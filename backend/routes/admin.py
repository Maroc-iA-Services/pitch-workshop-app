from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from datetime import datetime, timezone, timedelta
import json
import csv
import io
import os
import zipfile
import logging

from database import get_db
from models import Student
from schemas import (
    StudentResponse, StudentListItem, AdminLogin, TokenResponse
)
from services.pdf_generator import generate_pdf

from jose import jwt

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/admin", tags=["admin"])

# Persistent storage for PDFs
DATA_DIR = os.getenv("DATA_DIR", ".")
PDFS_DIR = os.path.join(DATA_DIR, "pdfs")
os.makedirs(PDFS_DIR, exist_ok=True)

SECRET_KEY = os.getenv("SECRET_KEY", "workshop-maroc-ia-secret-key-2024")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "maroc-ia-2024")
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 24


def create_token():
    expire = datetime.now(timezone.utc) + timedelta(hours=TOKEN_EXPIRE_HOURS)
    return jwt.encode({"exp": expire, "sub": "admin"}, SECRET_KEY, algorithm=ALGORITHM)


def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except Exception:
        raise HTTPException(status_code=401, detail="Token invalide ou expire")


def get_admin_token(authorization: str = Query(None, alias="token")):
    if not authorization:
        raise HTTPException(status_code=401, detail="Token requis")
    verify_token(authorization)


@router.post("/login", response_model=TokenResponse)
def admin_login(data: AdminLogin):
    if data.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Mot de passe incorrect")
    token = create_token()
    logger.info("Admin login successful")
    return TokenResponse(access_token=token)


@router.get("/students", response_model=list[StudentListItem])
def list_students(
    sector: str = None,
    search: str = None,
    db: Session = Depends(get_db),
    _=Depends(get_admin_token),
):
    try:
        query = select(Student).order_by(Student.created_at.desc())

        if sector:
            query = query.where(Student.sector == sector)
        if search:
            pattern = f"%{search}%"
            query = query.where(
                Student.full_name.ilike(pattern) | Student.project_name.ilike(pattern)
            )

        students = db.execute(query).scalars().all()
        return students
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"List students error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors du chargement des etudiants")


@router.get("/students/{student_id}", response_model=StudentResponse)
def get_student(student_id: int, db: Session = Depends(get_db), _=Depends(get_admin_token)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Etudiant non trouve")
    return student


@router.delete("/students/{student_id}")
def delete_student(student_id: int, db: Session = Depends(get_db), _=Depends(get_admin_token)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Etudiant non trouve")

    if student.pdf_path and os.path.exists(student.pdf_path):
        try:
            os.remove(student.pdf_path)
        except OSError:
            pass

    try:
        db.delete(student)
        db.commit()
        logger.info(f"Student deleted: {student_id}")
        return {"message": "Etudiant supprime avec succes"}
    except Exception as e:
        db.rollback()
        logger.error(f"Delete error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de la suppression")


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), _=Depends(get_admin_token)):
    try:
        total = db.execute(select(func.count(Student.id))).scalar() or 0

        today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        today_count = db.execute(
            select(func.count(Student.id)).where(Student.created_at >= today_start)
        ).scalar() or 0

        sectors = db.execute(
            select(Student.sector, func.count(Student.id))
            .group_by(Student.sector)
            .order_by(func.count(Student.id).desc())
        ).all()

        return {
            "total": total,
            "today": today_count,
            "sectors": [{"name": s[0] or "Non specifie", "count": s[1]} for s in sectors],
        }
    except Exception as e:
        logger.error(f"Stats error: {e}")
        return {"total": 0, "today": 0, "sectors": []}


@router.get("/export/csv")
def export_csv(db: Session = Depends(get_db), _=Depends(get_admin_token)):
    try:
        students = db.execute(select(Student).order_by(Student.created_at.desc())).scalars().all()

        output = io.StringIO()
        columns = [col.name for col in Student.__table__.columns if col.name not in ("id", "pdf_path")]
        writer = csv.DictWriter(output, fieldnames=columns)
        writer.writeheader()

        for student in students:
            row = {}
            for col in columns:
                val = getattr(student, col)
                if hasattr(val, "isoformat"):
                    val = val.isoformat()
                row[col] = val or ""
            writer.writerow(row)

        output.seek(0)
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode("utf-8-sig")),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=workshop_students.csv"}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"CSV export error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de l'export CSV")


@router.get("/export/json")
def export_json(db: Session = Depends(get_db), _=Depends(get_admin_token)):
    try:
        students = db.execute(select(Student).order_by(Student.created_at.desc())).scalars().all()

        data = []
        for student in students:
            student_dict = {}
            for col in Student.__table__.columns:
                val = getattr(student, col.name)
                if hasattr(val, "isoformat"):
                    val = val.isoformat()
                student_dict[col.name] = val or ""
            data.append(student_dict)

        json_bytes = json.dumps(data, ensure_ascii=False, indent=2).encode("utf-8")
        return StreamingResponse(
            io.BytesIO(json_bytes),
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=workshop_students.json"}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"JSON export error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de l'export JSON")


@router.get("/export/all-pdfs")
def export_all_pdfs(db: Session = Depends(get_db), _=Depends(get_admin_token)):
    try:
        students = db.execute(select(Student)).scalars().all()

        if not students:
            raise HTTPException(status_code=404, detail="Aucune soumission trouvee")

        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
            for student in students:
                pdf_path = student.pdf_path
                if not pdf_path or not os.path.exists(pdf_path):
                    try:
                        student_dict = {col.name: getattr(student, col.name) for col in Student.__table__.columns}
                        pdf_path = generate_pdf(student_dict, output_dir=PDFS_DIR)
                        student.pdf_path = pdf_path
                        db.commit()
                    except Exception as e:
                        logger.error(f"PDF regen failed for {student.id}: {e}")
                        continue

                if pdf_path and os.path.exists(pdf_path):
                    zf.write(pdf_path, os.path.basename(pdf_path))

        zip_buffer.seek(0)
        return StreamingResponse(
            zip_buffer,
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=all_pitches.zip"}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"ZIP export error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de l'export ZIP")
