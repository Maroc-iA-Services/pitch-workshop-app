from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class StudentSubmit(BaseModel):
    # Informations personnelles
    full_name: str = Field(..., min_length=2, max_length=200)
    email: EmailStr
    phone: str = ""
    project_name: str = Field(..., min_length=2, max_length=300)
    sector: str = ""
    city: str = ""

    # Section 1 - Le probleme / Le client
    problem_what: str = ""
    problem_for_whom: str = ""
    problem_scale: str = ""
    problem_why_now: str = ""
    target_beneficiaries: str = ""
    target_market_size: str = ""
    target_profile: str = ""

    # Section 2 - La solution
    solution_what: str = ""
    solution_how: str = ""
    solution_why_different: str = ""

    # Section 3 - Votre differenciation
    diff_why_you: str = ""
    diff_competitive: str = ""
    diff_innovation: str = ""
    diff_territorial: str = ""

    # Section 4 - Le modele economique
    model_revenue: str = ""
    model_who_pays: str = ""
    model_viability: str = ""

    # Section 5 - Impact et resultats attendus
    impact_jobs: str = ""
    impact_social: str = ""
    impact_environmental: str = ""
    impact_indicators: str = ""

    # Section 6 - Les ressources
    resources_logistics: str = ""
    resources_skills: str = ""

    # Section 7 - Plan de financement
    finance_total_cost: str = ""
    finance_revenue_sources: str = ""
    finance_funding_need: str = ""
    finance_projection: str = ""

    # Section 8 - Ce que vous demandez
    ask_what: str = ""
    ask_trigger: str = ""
    ask_closing: str = ""


class StudentResponse(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str
    project_name: str
    sector: str
    city: str

    problem_what: str
    problem_for_whom: str
    problem_scale: str
    problem_why_now: str
    target_beneficiaries: str
    target_market_size: str
    target_profile: str

    solution_what: str
    solution_how: str
    solution_why_different: str

    diff_why_you: str
    diff_competitive: str
    diff_innovation: str
    diff_territorial: str

    model_revenue: str
    model_who_pays: str
    model_viability: str

    impact_jobs: str
    impact_social: str
    impact_environmental: str
    impact_indicators: str

    resources_logistics: str
    resources_skills: str

    finance_total_cost: str
    finance_revenue_sources: str
    finance_funding_need: str
    finance_projection: str

    ask_what: str
    ask_trigger: str
    ask_closing: str

    created_at: datetime
    pdf_path: str

    model_config = {"from_attributes": True}


class StudentListItem(BaseModel):
    id: int
    full_name: str
    email: str
    project_name: str
    sector: str
    city: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminLogin(BaseModel):
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
