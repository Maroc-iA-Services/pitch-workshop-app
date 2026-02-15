from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import select
import os
import logging

from database import get_db
from models import Student
from schemas import StudentSubmit, StudentResponse
from services.pdf_generator import generate_pdf

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/students", tags=["students"])

# Persistent storage for PDFs
DATA_DIR = os.getenv("DATA_DIR", ".")
PDFS_DIR = os.path.join(DATA_DIR, "pdfs")
os.makedirs(PDFS_DIR, exist_ok=True)


@router.post("/submit", response_model=StudentResponse)
def submit_student(data: StudentSubmit, db: Session = Depends(get_db)):
    try:
        # Check for duplicate email
        existing = db.execute(
            select(Student).where(Student.email == data.email)
        ).scalar_one_or_none()

        if existing:
            for key, value in data.model_dump().items():
                setattr(existing, key, value)
            student = existing
        else:
            student = Student(**data.model_dump())
            db.add(student)

        db.flush()

        # Generate PDF - non-blocking: if it fails, we still save the data
        try:
            student_dict = {col.name: getattr(student, col.name) for col in Student.__table__.columns}
            pdf_path = generate_pdf(student_dict, output_dir=PDFS_DIR)
            student.pdf_path = pdf_path
            logger.info(f"PDF generated: {pdf_path}")
        except Exception as e:
            logger.error(f"PDF generation failed for {data.full_name}: {e}")
            student.pdf_path = ""

        db.commit()
        db.refresh(student)
        logger.info(f"Student submitted: {data.full_name} ({data.email})")
        return student

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Submit error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de la soumission. Veuillez reessayer.")


@router.get("/{student_id}/pdf")
def download_pdf(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Etudiant non trouve")

    if not student.pdf_path or not os.path.exists(student.pdf_path):
        # Regenerate PDF on demand
        try:
            student_dict = {col.name: getattr(student, col.name) for col in Student.__table__.columns}
            pdf_path = generate_pdf(student_dict, output_dir=PDFS_DIR)
            student.pdf_path = pdf_path
            db.commit()
            logger.info(f"PDF regenerated for student {student_id}")
        except Exception as e:
            logger.error(f"PDF regeneration failed for student {student_id}: {e}")
            raise HTTPException(status_code=500, detail="La generation du PDF a echoue. Veuillez reessayer.")

    return FileResponse(
        student.pdf_path,
        media_type="application/pdf",
        filename=os.path.basename(student.pdf_path)
    )
