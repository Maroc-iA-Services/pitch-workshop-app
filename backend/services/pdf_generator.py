import os
import re
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from reportlab.platypus import (
    Paragraph, Spacer, Table, TableStyle,
    PageBreak, Frame, PageTemplate, BaseDocTemplate
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

import arabic_reshaper
from bidi.algorithm import get_display

# --- Font Registration ---
FONTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "fonts")

_fonts_registered = False

def register_fonts():
    global _fonts_registered
    if _fonts_registered:
        return
    try:
        pdfmetrics.registerFont(TTFont("Amiri", os.path.join(FONTS_DIR, "Amiri-Regular.ttf")))
        pdfmetrics.registerFont(TTFont("Amiri-Bold", os.path.join(FONTS_DIR, "Amiri-Bold.ttf")))
        pdfmetrics.registerFont(TTFont("Amiri-Italic", os.path.join(FONTS_DIR, "Amiri-Italic.ttf")))
        pdfmetrics.registerFont(TTFont("Amiri-BoldItalic", os.path.join(FONTS_DIR, "Amiri-BoldItalic.ttf")))
        pdfmetrics.registerFontFamily(
            "Amiri",
            normal="Amiri",
            bold="Amiri-Bold",
            italic="Amiri-Italic",
            boldItalic="Amiri-BoldItalic",
        )
        _fonts_registered = True
    except Exception as e:
        print(f"Font registration warning: {e}")
        _fonts_registered = True  # Don't retry


# --- Arabic Text Processing ---
ARABIC_RE = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]')

def has_arabic(text):
    return bool(ARABIC_RE.search(text or ""))

def process_text(text):
    """Process text for PDF rendering - reshapes Arabic and applies bidi."""
    if not text:
        return text
    if has_arabic(text):
        reshaped = arabic_reshaper.reshape(text)
        return get_display(reshaped)
    return text

def safe_value(value):
    """Escape HTML and process Arabic in user text for Paragraph."""
    if not value or not value.strip():
        return ""
    escaped = (value.replace("&", "&amp;")
               .replace("<", "&lt;")
               .replace(">", "&gt;"))
    # Process each line for Arabic
    lines = escaped.split("\n")
    processed = []
    for line in lines:
        processed.append(process_text(line))
    return "<br/>".join(processed)


# --- Colors ---
PRIMARY_DARK = HexColor("#1e3a5f")
ACCENT_GOLD = HexColor("#d4af37")
WHITE = HexColor("#ffffff")
TEXT_DARK = HexColor("#2d3748")
TEXT_LIGHT = HexColor("#4a5568")

SECTION_COLORS = {
    1: {"border": HexColor("#fc8181"), "title": HexColor("#c53030")},
    2: {"border": HexColor("#63b3ed"), "title": HexColor("#2b6cb0")},
    3: {"border": HexColor("#68d391"), "title": HexColor("#276749")},
    4: {"border": HexColor("#f6ad55"), "title": HexColor("#c05621")},
    5: {"border": HexColor("#b794f4"), "title": HexColor("#6b46c1")},
    6: {"border": HexColor("#ecc94b"), "title": HexColor("#975a16")},
    7: {"border": HexColor("#a0aec0"), "title": HexColor("#2d3748")},
    8: {"border": HexColor("#d4af37"), "title": HexColor("#92400e")},
}


# --- Styles ---
def get_styles():
    styles = getSampleStyleSheet()

    # Use Amiri for all styles (supports Arabic + Latin)
    FONT = "Amiri"
    FONT_B = "Amiri-Bold"
    FONT_BI = "Amiri-BoldItalic"

    styles.add(ParagraphStyle(
        name="SectionTitle", fontName=FONT_B, fontSize=16,
        textColor=PRIMARY_DARK, spaceAfter=4*mm, spaceBefore=6*mm, leading=22,
    ))
    styles.add(ParagraphStyle(
        name="FieldLabel", fontName=FONT_B, fontSize=10,
        textColor=TEXT_DARK, spaceAfter=2*mm, leading=14,
    ))
    styles.add(ParagraphStyle(
        name="FieldValue", fontName=FONT, fontSize=10,
        textColor=TEXT_LIGHT, spaceAfter=4*mm, leading=15, alignment=TA_JUSTIFY,
    ))
    styles.add(ParagraphStyle(
        name="FieldValueRTL", fontName=FONT, fontSize=10,
        textColor=TEXT_LIGHT, spaceAfter=4*mm, leading=15, alignment=TA_RIGHT,
        wordWrap="RTL",
    ))
    styles.add(ParagraphStyle(
        name="ClosingQuote", fontName=FONT_BI, fontSize=14,
        textColor=PRIMARY_DARK, alignment=TA_CENTER,
        spaceBefore=6*mm, spaceAfter=6*mm, leading=22,
        leftIndent=15*mm, rightIndent=15*mm,
    ))
    styles.add(ParagraphStyle(
        name="Footer", fontName=FONT, fontSize=8,
        textColor=TEXT_LIGHT, alignment=TA_CENTER,
    ))
    return styles


# --- Cover Page ---
class CoverPage:
    def __init__(self, data):
        self.data = data

    def draw(self, canvas_obj, doc):
        register_fonts()
        width, height = A4
        canvas_obj.saveState()

        # Gradient background
        for i in range(100):
            ratio = i / 100
            r = 0x1e/255 + (0x6c-0x1e)/255 * ratio
            g = 0x3a/255 + (0x63-0x3a)/255 * ratio
            b = 0x5f/255 + (0xff-0x5f)/255 * ratio
            canvas_obj.setFillColorRGB(r, g, b)
            y = height - (height * (i+1) / 100)
            canvas_obj.rect(0, y, width, height/100 + 1, fill=True, stroke=False)

        # Gold accent line
        canvas_obj.setStrokeColor(ACCENT_GOLD)
        canvas_obj.setLineWidth(2)
        canvas_obj.line(width/2 - 40*mm, height-60*mm, width/2 + 40*mm, height-60*mm)

        # Title
        canvas_obj.setFillColor(WHITE)
        canvas_obj.setFont("Amiri-Bold", 12)
        canvas_obj.drawCentredString(width/2, height-45*mm, "MAROC iA SERVICES")

        canvas_obj.setFont("Amiri", 11)
        canvas_obj.setFillColor(HexColor("#e2e8f0"))
        canvas_obj.drawCentredString(width/2, height-52*mm, "Workshop IA & Entrepreneuriat")

        # Gold line under subtitle
        canvas_obj.setStrokeColor(ACCENT_GOLD)
        canvas_obj.setLineWidth(1.5)
        canvas_obj.line(width/2 - 30*mm, height-58*mm, width/2 + 30*mm, height-58*mm)

        # Main title
        canvas_obj.setFillColor(WHITE)
        canvas_obj.setFont("Amiri-Bold", 28)
        canvas_obj.drawCentredString(width/2, height-85*mm, "Pitch Entrepreneurial")

        # Project name (may be Arabic)
        project = self.data.get("project_name", "")
        display_project = process_text(project)
        canvas_obj.setFillColor(ACCENT_GOLD)
        size = 22 if len(project) <= 35 else 18
        canvas_obj.setFont("Amiri-Bold", size)
        canvas_obj.drawCentredString(width/2, height-110*mm, display_project)

        # Student info
        canvas_obj.setFillColor(WHITE)
        canvas_obj.setFont("Amiri", 13)
        y_info = height - 140*mm

        for item in [self.data.get("full_name",""), self.data.get("sector",""), self.data.get("city","")]:
            if item:
                canvas_obj.drawCentredString(width/2, y_info, process_text(item))
                y_info -= 8*mm

        # Date
        canvas_obj.setFont("Amiri", 10)
        canvas_obj.setFillColor(HexColor("#a0aec0"))
        created = self.data.get("created_at", "")
        if created:
            date_str = created.strftime("%d/%m/%Y") if hasattr(created, "strftime") else str(created)[:10]
            canvas_obj.drawCentredString(width/2, y_info - 10*mm, f"Soumis le {date_str}")

        # Bottom line
        canvas_obj.setStrokeColor(ACCENT_GOLD)
        canvas_obj.setLineWidth(1)
        canvas_obj.line(30*mm, 30*mm, width-30*mm, 30*mm)

        canvas_obj.setFillColor(HexColor("#a0aec0"))
        canvas_obj.setFont("Amiri", 8)
        canvas_obj.drawCentredString(width/2, 22*mm, "Maroc iA Services - Workshop IA & Entrepreneuriat")

        canvas_obj.restoreState()


def add_footer(canvas_obj, doc):
    register_fonts()
    width, _ = A4
    canvas_obj.saveState()
    canvas_obj.setFillColor(TEXT_LIGHT)
    canvas_obj.setFont("Amiri", 8)
    canvas_obj.drawCentredString(width/2, 15*mm, "Maroc iA Services - Workshop IA & Entrepreneuriat")
    canvas_obj.drawRightString(width - 20*mm, 15*mm, f"Page {doc.page}")
    canvas_obj.restoreState()


# --- Section Builder ---
def build_section_block(section_num, title, fields, styles):
    colors = SECTION_COLORS[section_num]
    elements = []

    section_title = Paragraph(
        f"<font color='{colors['title'].hexval()}'>{section_num}. {title}</font>",
        styles["SectionTitle"]
    )
    elements.append(section_title)

    line_table = Table([[""]], colWidths=[170*mm], rowHeights=[1])
    line_table.setStyle(TableStyle([("BACKGROUND", (0,0), (-1,-1), colors["border"])]))
    elements.append(line_table)
    elements.append(Spacer(1, 3*mm))

    for label, value in fields:
        if value and value.strip():
            elements.append(Paragraph(label, styles["FieldLabel"]))
            processed = safe_value(value)
            # Use RTL style if Arabic content
            style = styles["FieldValueRTL"] if has_arabic(value) else styles["FieldValue"]
            elements.append(Paragraph(processed, style))

    elements.append(Spacer(1, 4*mm))
    return elements


# --- Main PDF Generator ---
def generate_pdf(student_data: dict, output_dir: str = "pdfs") -> str:
    register_fonts()
    os.makedirs(output_dir, exist_ok=True)

    # Build filename (keep only alphanumeric + Arabic chars)
    safe_name = "".join(c for c in student_data["full_name"] if c.isalnum() or c in " -_").strip() or "student"
    safe_project = "".join(c for c in student_data["project_name"] if c.isalnum() or c in " -_").strip() or "project"
    filename = f"pitch_{safe_name}_{safe_project}.pdf".replace(" ", "_")
    filepath = os.path.join(output_dir, filename)

    styles = get_styles()
    cover = CoverPage(student_data)

    doc = BaseDocTemplate(
        filepath, pagesize=A4,
        leftMargin=20*mm, rightMargin=20*mm,
        topMargin=20*mm, bottomMargin=25*mm,
    )

    cover_frame = Frame(0, 0, A4[0], A4[1], id="cover")
    cover_template = PageTemplate(id="cover", frames=cover_frame, onPage=cover.draw)

    content_frame = Frame(20*mm, 25*mm, A4[0]-40*mm, A4[1]-45*mm, id="content")
    content_template = PageTemplate(id="content", frames=content_frame, onPage=add_footer)

    doc.addPageTemplates([cover_template, content_template])

    from reportlab.platypus.doctemplate import NextPageTemplate
    story = [Spacer(1, 1), NextPageTemplate("content"), PageBreak()]

    # Section 1 - Two columns
    colors1 = SECTION_COLORS[1]
    story.append(Paragraph(
        f"<font color='{colors1['title'].hexval()}'>1. Le Probleme / Le Client</font>",
        styles["SectionTitle"]
    ))
    line = Table([[""]], colWidths=[170*mm], rowHeights=[1])
    line.setStyle(TableStyle([("BACKGROUND", (0,0), (-1,-1), colors1["border"])]))
    story.append(line)
    story.append(Spacer(1, 3*mm))

    def make_field_elements(label, value):
        elems = []
        if value and value.strip():
            elems.append(Paragraph(label, styles["FieldLabel"]))
            style = styles["FieldValueRTL"] if has_arabic(value) else styles["FieldValue"]
            elems.append(Paragraph(safe_value(value), style))
        return elems

    left = [Paragraph("<font color='#c53030'><b>Le Probleme</b></font>", styles["FieldLabel"])]
    for lbl, key in [("Quel probleme ?", "problem_what"), ("Pour qui ?", "problem_for_whom"),
                     ("Quelle ampleur ?", "problem_scale"), ("Pourquoi maintenant ?", "problem_why_now")]:
        left.extend(make_field_elements(lbl, student_data.get(key, "")))

    right = [Paragraph("<font color='#c53030'><b>La Cible</b></font>", styles["FieldLabel"])]
    for lbl, key in [("Beneficiaires / clients ?", "target_beneficiaries"),
                     ("Taille du marche ?", "target_market_size"), ("Profil type ?", "target_profile")]:
        right.extend(make_field_elements(lbl, student_data.get(key, "")))

    col_table = Table([[left, right]], colWidths=[82*mm, 82*mm])
    col_table.setStyle(TableStyle([
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("LEFTPADDING", (0,0), (-1,-1), 2*mm),
        ("RIGHTPADDING", (0,0), (-1,-1), 2*mm),
    ]))
    story.append(col_table)
    story.append(Spacer(1, 6*mm))

    # Sections 2-7
    sections = [
        (2, "La Solution", [
            ("Que proposez-vous ?", "solution_what"), ("Comment ca fonctionne ?", "solution_how"),
            ("Pourquoi c'est different ?", "solution_why_different"),
        ]),
        (3, "Votre Differenciation", [
            ("Pourquoi vous ?", "diff_why_you"), ("Avantage competitif ?", "diff_competitive"),
            ("Innovation ?", "diff_innovation"), ("Ancrage territorial ?", "diff_territorial"),
        ]),
        (4, "Le Modele Economique", [
            ("Comment ca genere des revenus ?", "model_revenue"), ("Qui paie ?", "model_who_pays"),
            ("Logique de viabilite", "model_viability"),
        ]),
        (5, "Impact et Resultats Attendus", [
            ("Emplois crees", "impact_jobs"), ("Impact social", "impact_social"),
            ("Impact environnemental", "impact_environmental"), ("Indicateurs mesurables", "impact_indicators"),
        ]),
        (6, "Les Ressources", [
            ("Ressources logistiques et techniques", "resources_logistics"),
            ("Competences", "resources_skills"),
        ]),
        (7, "Le Plan de Financement", [
            ("Cout global", "finance_total_cost"), ("Sources de revenus", "finance_revenue_sources"),
            ("Besoin de financement", "finance_funding_need"), ("Projection synthetique", "finance_projection"),
        ]),
    ]

    for num, title, field_defs in sections:
        fields = [(lbl, student_data.get(key, "")) for lbl, key in field_defs]
        story.extend(build_section_block(num, title, fields, styles))

    # Section 8
    s8_fields = [
        ("Ce que vous demandez", student_data.get("ask_what", "")),
        ("Ce que cela permet de declencher", student_data.get("ask_trigger", "")),
    ]
    story.extend(build_section_block(8, "Ce que Vous Demandez", s8_fields, styles))

    # Closing quote
    closing = student_data.get("ask_closing", "")
    if closing and closing.strip():
        processed_closing = safe_value(closing)
        story.append(Spacer(1, 4*mm))
        story.append(Paragraph(f'"{processed_closing}"', styles["ClosingQuote"]))
        gold_line = Table([[""]], colWidths=[80*mm], rowHeights=[1.5])
        gold_line.setStyle(TableStyle([("BACKGROUND", (0,0), (-1,-1), ACCENT_GOLD), ("ALIGN", (0,0), (-1,-1), "CENTER")]))
        story.append(gold_line)

    doc.build(story)
    return filepath
