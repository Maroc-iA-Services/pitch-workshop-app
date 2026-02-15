from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
import os
import logging
import traceback

from database import engine, Base
from routes import students, admin

# Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# Create tables
Base.metadata.create_all(bind=engine)

# Create pdfs directory in persistent storage
DATA_DIR = os.getenv("DATA_DIR", ".")
PDFS_DIR = os.path.join(DATA_DIR, "pdfs")
os.makedirs(PDFS_DIR, exist_ok=True)
logger.info(f"PDFs directory: {PDFS_DIR}")

app = FastAPI(
    title="Maroc iA Services - Workshop Pitch",
    description="Application de workshop pour pitch entrepreneurial",
    version="1.0.0",
)


# Global exception handler - catches ANY unhandled error and returns JSON instead of crashing
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.method} {request.url.path}: {exc}")
    logger.error(traceback.format_exc())
    return JSONResponse(
        status_code=500,
        content={"detail": "Une erreur interne est survenue. Veuillez reessayer."},
    )


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        os.getenv("FRONTEND_URL", ""),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers FIRST (before static files catch-all)
app.include_router(students.router)
app.include_router(admin.router)


@app.get("/health")
def health():
    return {"status": "ok"}


# Serve frontend build if it exists (single deployment mode)
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "frontend_dist")

if os.path.isdir(FRONTEND_DIR):
    logger.info(f"Serving frontend from {FRONTEND_DIR}")

    # Serve static assets (JS, CSS, images)
    assets_dir = os.path.join(FRONTEND_DIR, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="frontend_assets")

    # Catch-all: serve index.html for any non-API route (SPA routing)
    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        file_path = os.path.join(FRONTEND_DIR, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))
else:
    logger.info("No frontend_dist found - running in API-only mode")
    os.makedirs("static", exist_ok=True)
    app.mount("/static", StaticFiles(directory="static"), name="static")

    @app.get("/")
    def root():
        return {"message": "Maroc iA Services - Workshop Pitch API", "status": "running"}
