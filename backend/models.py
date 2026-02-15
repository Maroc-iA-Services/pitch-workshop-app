from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime, timezone
from database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, autoincrement=True)

    # Informations personnelles
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    phone = Column(String, default="")
    project_name = Column(String, nullable=False)
    sector = Column(String, default="")
    city = Column(String, default="")

    # Section 1 - Le probleme / Le client
    problem_what = Column(Text, default="")
    problem_for_whom = Column(Text, default="")
    problem_scale = Column(Text, default="")
    problem_why_now = Column(Text, default="")
    target_beneficiaries = Column(Text, default="")
    target_market_size = Column(Text, default="")
    target_profile = Column(Text, default="")

    # Section 2 - La solution
    solution_what = Column(Text, default="")
    solution_how = Column(Text, default="")
    solution_why_different = Column(Text, default="")

    # Section 3 - Votre differenciation
    diff_why_you = Column(Text, default="")
    diff_competitive = Column(Text, default="")
    diff_innovation = Column(Text, default="")
    diff_territorial = Column(Text, default="")

    # Section 4 - Le modele economique
    model_revenue = Column(Text, default="")
    model_who_pays = Column(Text, default="")
    model_viability = Column(Text, default="")

    # Section 5 - Impact et resultats attendus
    impact_jobs = Column(Text, default="")
    impact_social = Column(Text, default="")
    impact_environmental = Column(Text, default="")
    impact_indicators = Column(Text, default="")

    # Section 6 - Les ressources
    resources_logistics = Column(Text, default="")
    resources_skills = Column(Text, default="")

    # Section 7 - Plan de financement
    finance_total_cost = Column(Text, default="")
    finance_revenue_sources = Column(Text, default="")
    finance_funding_need = Column(Text, default="")
    finance_projection = Column(Text, default="")

    # Section 8 - Ce que vous demandez
    ask_what = Column(Text, default="")
    ask_trigger = Column(Text, default="")
    ask_closing = Column(Text, default="")

    # Metadonnees
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    pdf_path = Column(String, default="")
