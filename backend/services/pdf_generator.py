import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm, cm
from reportlab.lib.colors import HexColor, white, black
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, Frame, PageTemplate, BaseDocTemplate, KeepTogether
)
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader


# Colors
PRIMARY_DARK = HexColor("#1e3a5f")
PRIMARY_LIGHT = HexColor("#6c63ff")
ACCENT_GOLD = HexColor("#d4af37")
WHITE = HexColor("#ffffff")
TEXT_DARK = HexColor("#2d3748")
TEXT_LIGHT = HexColor("#4a5568")

SECTION_COLORS = {
    1: {"bg": HexColor("#fff5f5"), "border": HexColor("#fc8181"), "title": HexColor("#c53030")},
    2: {"bg": HexColor("#ebf8ff"), "border": HexColor("#63b3ed"), "title": HexColor("#2b6cb0")},
    3: {"bg": HexColor("#f0fff4"), "border": HexColor("#68d391"), "title": HexColor("#276749")},
    4: {"bg": HexColor("#fffaf0"), "border": HexColor("#f6ad55"), "title": HexColor("#c05621")},
    5: {"bg": HexColor("#faf5ff"), "border": HexColor("#b794f4"), "title": HexColor("#6b46c1")},
    6: {"bg": HexColor("#fffff0"), "border": HexColor("#ecc94b"), "title": HexColor("#975a16")},
    7: {"bg": HexColor("#edf2f7"), "border": HexColor("#a0aec0"), "title": HexColor("#2d3748")},
    8: {"bg": HexColor("#fefcf3"), "border": HexColor("#d4af37"), "title": HexColor("#92400e")},
}


def get_styles():
    styles = getSampleStyleSheet()

    styles.add(ParagraphStyle(
        name="CoverTitle",
        fontName="Helvetica-Bold",
        fontSize=28,
        textColor=WHITE,
        alignment=TA_CENTER,
        spaceAfter=10 * mm,
        leading=34,
    ))
    styles.add(ParagraphStyle(
        name="CoverSubtitle",
        fontName="Helvetica",
        fontSize=14,
        textColor=HexColor("#e2e8f0"),
        alignment=TA_CENTER,
        spaceAfter=6 * mm,
        leading=18,
    ))
    styles.add(ParagraphStyle(
        name="CoverProject",
        fontName="Helvetica-Bold",
        fontSize=22,
        textColor=ACCENT_GOLD,
        alignment=TA_CENTER,
        spaceAfter=8 * mm,
        leading=28,
    ))
    styles.add(ParagraphStyle(
        name="CoverInfo",
        fontName="Helvetica",
        fontSize=12,
        textColor=WHITE,
        alignment=TA_CENTER,
        spaceAfter=4 * mm,
        leading=16,
    ))
    styles.add(ParagraphStyle(
        name="SectionTitle",
        fontName="Helvetica-Bold",
        fontSize=16,
        textColor=PRIMARY_DARK,
        spaceAfter=4 * mm,
        spaceBefore=6 * mm,
        leading=20,
    ))
    styles.add(ParagraphStyle(
        name="FieldLabel",
        fontName="Helvetica-Bold",
        fontSize=10,
        textColor=TEXT_DARK,
        spaceAfter=2 * mm,
        leading=13,
    ))
    styles.add(ParagraphStyle(
        name="FieldValue",
        fontName="Helvetica",
        fontSize=10,
        textColor=TEXT_LIGHT,
        spaceAfter=4 * mm,
        leading=14,
        alignment=TA_JUSTIFY,
    ))
    styles.add(ParagraphStyle(
        name="ClosingQuote",
        fontName="Helvetica-BoldOblique",
        fontSize=14,
        textColor=PRIMARY_DARK,
        alignment=TA_CENTER,
        spaceBefore=6 * mm,
        spaceAfter=6 * mm,
        leading=20,
        leftIndent=15 * mm,
        rightIndent=15 * mm,
    ))
    styles.add(ParagraphStyle(
        name="Footer",
        fontName="Helvetica",
        fontSize=8,
        textColor=TEXT_LIGHT,
        alignment=TA_CENTER,
    ))
    return styles


class CoverPage:
    def __init__(self, student_data):
        self.data = student_data

    def draw(self, canvas_obj, doc):
        width, height = A4
        # Gradient background
        canvas_obj.saveState()

        steps = 100
        for i in range(steps):
            ratio = i / steps
            r = 0x1e / 255 + (0x6c - 0x1e) / 255 * ratio
            g = 0x3a / 255 + (0x63 - 0x3a) / 255 * ratio
            b = 0x5f / 255 + (0xff - 0x5f) / 255 * ratio
            canvas_obj.setFillColorRGB(r, g, b)
            y = height - (height * (i + 1) / steps)
            h = height / steps + 1
            canvas_obj.rect(0, y, width, h, fill=True, stroke=False)

        # Decorative elements
        canvas_obj.setStrokeColor(HexColor("#ffffff33"))
        canvas_obj.setLineWidth(0.5)
        for i in range(5):
            y_pos = height - 40 * mm - i * 30 * mm
            canvas_obj.line(20 * mm, y_pos, width - 20 * mm, y_pos)

        # Gold accent line
        canvas_obj.setStrokeColor(ACCENT_GOLD)
        canvas_obj.setLineWidth(2)
        canvas_obj.line(width / 2 - 40 * mm, height - 60 * mm, width / 2 + 40 * mm, height - 60 * mm)

        # Title
        canvas_obj.setFillColor(WHITE)
        canvas_obj.setFont("Helvetica-Bold", 12)
        canvas_obj.drawCentredString(width / 2, height - 45 * mm, "MAROC iA SERVICES")

        canvas_obj.setFont("Helvetica", 11)
        canvas_obj.setFillColor(HexColor("#e2e8f0"))
        canvas_obj.drawCentredString(width / 2, height - 52 * mm, "Workshop IA & Entrepreneuriat")

        # Gold line under subtitle
        canvas_obj.setStrokeColor(ACCENT_GOLD)
        canvas_obj.setLineWidth(1.5)
        canvas_obj.line(width / 2 - 30 * mm, height - 58 * mm, width / 2 + 30 * mm, height - 58 * mm)

        # Main title
        canvas_obj.setFillColor(WHITE)
        canvas_obj.setFont("Helvetica-Bold", 28)
        canvas_obj.drawCentredString(width / 2, height - 85 * mm, "Pitch Entrepreneurial")

        # Project name
        canvas_obj.setFillColor(ACCENT_GOLD)
        canvas_obj.setFont("Helvetica-Bold", 22)
        project = self.data.get("project_name", "")
        if len(project) > 35:
            # Split long project names
            canvas_obj.setFont("Helvetica-Bold", 18)
        canvas_obj.drawCentredString(width / 2, height - 110 * mm, project)

        # Student info
        canvas_obj.setFillColor(WHITE)
        canvas_obj.setFont("Helvetica", 13)
        y_info = height - 140 * mm

        info_items = [
            self.data.get("full_name", ""),
            self.data.get("sector", ""),
            self.data.get("city", ""),
        ]
        for item in info_items:
            if item:
                canvas_obj.drawCentredString(width / 2, y_info, item)
                y_info -= 8 * mm

        # Date
        canvas_obj.setFont("Helvetica", 10)
        canvas_obj.setFillColor(HexColor("#a0aec0"))
        created = self.data.get("created_at", "")
        if created:
            if hasattr(created, "strftime"):
                date_str = created.strftime("%d/%m/%Y")
            else:
                date_str = str(created)[:10]
            canvas_obj.drawCentredString(width / 2, y_info - 10 * mm, f"Soumis le {date_str}")

        # Bottom decorative line
        canvas_obj.setStrokeColor(ACCENT_GOLD)
        canvas_obj.setLineWidth(1)
        canvas_obj.line(30 * mm, 30 * mm, width - 30 * mm, 30 * mm)

        canvas_obj.setFillColor(HexColor("#a0aec0"))
        canvas_obj.setFont("Helvetica", 8)
        canvas_obj.drawCentredString(width / 2, 22 * mm, "Maroc iA Services - Workshop IA & Entrepreneuriat")

        canvas_obj.restoreState()


def add_footer(canvas_obj, doc):
    width, _ = A4
    canvas_obj.saveState()
    canvas_obj.setFillColor(TEXT_LIGHT)
    canvas_obj.setFont("Helvetica", 8)
    canvas_obj.drawCentredString(
        width / 2, 15 * mm,
        "Maroc iA Services - Workshop IA & Entrepreneuriat"
    )
    # Page number
    canvas_obj.drawRightString(
        width - 20 * mm, 15 * mm,
        f"Page {doc.page}"
    )
    canvas_obj.restoreState()


def build_section_block(section_num, title, fields, styles):
    colors = SECTION_COLORS[section_num]
    elements = []

    # Section header
    section_title = Paragraph(
        f"<font color='{colors['title'].hexval()}'>{section_num}. {title}</font>",
        styles["SectionTitle"]
    )
    elements.append(section_title)

    # Separator line
    line_table = Table([[""]],
                       colWidths=[170 * mm],
                       rowHeights=[1])
    line_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors["border"]),
        ("LINEBELOW", (0, 0), (-1, -1), 0, colors["border"]),
    ]))
    elements.append(line_table)
    elements.append(Spacer(1, 3 * mm))

    for label, value in fields:
        if value and value.strip():
            elements.append(Paragraph(label, styles["FieldLabel"]))
            # Escape HTML entities in user input
            safe_value = (value.replace("&", "&amp;")
                         .replace("<", "&lt;")
                         .replace(">", "&gt;")
                         .replace("\n", "<br/>"))
            elements.append(Paragraph(safe_value, styles["FieldValue"]))

    elements.append(Spacer(1, 4 * mm))
    return elements


def generate_pdf(student_data: dict, output_dir: str = "pdfs") -> str:
    os.makedirs(output_dir, exist_ok=True)

    safe_name = "".join(c for c in student_data["full_name"] if c.isalnum() or c in " -_").strip()
    safe_project = "".join(c for c in student_data["project_name"] if c.isalnum() or c in " -_").strip()
    filename = f"pitch_{safe_name}_{safe_project}.pdf".replace(" ", "_")
    filepath = os.path.join(output_dir, filename)

    styles = get_styles()
    cover = CoverPage(student_data)

    doc = BaseDocTemplate(
        filepath,
        pagesize=A4,
        leftMargin=20 * mm,
        rightMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=25 * mm,
    )

    # Cover page template (no footer)
    cover_frame = Frame(0, 0, A4[0], A4[1], id="cover")
    cover_template = PageTemplate(
        id="cover",
        frames=cover_frame,
        onPage=cover.draw
    )

    # Content page template (with footer)
    content_frame = Frame(
        20 * mm, 25 * mm,
        A4[0] - 40 * mm, A4[1] - 45 * mm,
        id="content"
    )
    content_template = PageTemplate(
        id="content",
        frames=content_frame,
        onPage=add_footer
    )

    doc.addPageTemplates([cover_template, content_template])

    story = []

    # Cover page - just a spacer since cover is drawn on page background
    story.append(Spacer(1, 1))
    story.append(PageBreak())

    # Switch to content template
    from reportlab.platypus.doctemplate import NextPageTemplate
    story.insert(1, NextPageTemplate("content"))

    # Section 1 - Le probleme / Le client
    s1_problem_fields = [
        ("Quel probleme resolvez-vous ?", student_data.get("problem_what", "")),
        ("Pour qui ?", student_data.get("problem_for_whom", "")),
        ("Quelle ampleur a ce probleme ?", student_data.get("problem_scale", "")),
        ("Pourquoi maintenant ?", student_data.get("problem_why_now", "")),
    ]
    s1_target_fields = [
        ("Qui sont les beneficiaires / clients ?", student_data.get("target_beneficiaries", "")),
        ("Taille du marche ?", student_data.get("target_market_size", "")),
        ("Profil type de votre client ?", student_data.get("target_profile", "")),
    ]

    # Build two-column layout for Section 1
    colors1 = SECTION_COLORS[1]
    section1_title = Paragraph(
        f"<font color='{colors1['title'].hexval()}'>1. Le Probleme / Le Client</font>",
        styles["SectionTitle"]
    )
    story.append(section1_title)

    line_table = Table([[""]],
                       colWidths=[170 * mm],
                       rowHeights=[1])
    line_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors1["border"]),
    ]))
    story.append(line_table)
    story.append(Spacer(1, 3 * mm))

    # Left column content
    left_elements = []
    left_elements.append(Paragraph(
        "<font color='#c53030'><b>Le Probleme</b></font>", styles["FieldLabel"]
    ))
    for label, value in s1_problem_fields:
        if value and value.strip():
            left_elements.append(Paragraph(label, styles["FieldLabel"]))
            safe_val = (value.replace("&", "&amp;").replace("<", "&lt;")
                       .replace(">", "&gt;").replace("\n", "<br/>"))
            left_elements.append(Paragraph(safe_val, styles["FieldValue"]))

    # Right column content
    right_elements = []
    right_elements.append(Paragraph(
        "<font color='#c53030'><b>La Cible</b></font>", styles["FieldLabel"]
    ))
    for label, value in s1_target_fields:
        if value and value.strip():
            right_elements.append(Paragraph(label, styles["FieldLabel"]))
            safe_val = (value.replace("&", "&amp;").replace("<", "&lt;")
                       .replace(">", "&gt;").replace("\n", "<br/>"))
            right_elements.append(Paragraph(safe_val, styles["FieldValue"]))

    # Create two-column table
    col_width = 82 * mm
    data = [[left_elements, right_elements]]
    col_table = Table(data, colWidths=[col_width, col_width])
    col_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 2 * mm),
        ("RIGHTPADDING", (0, 0), (-1, -1), 2 * mm),
    ]))
    story.append(col_table)
    story.append(Spacer(1, 6 * mm))

    # Section 2 - La solution
    s2_fields = [
        ("Que proposez-vous ?", student_data.get("solution_what", "")),
        ("Comment ca fonctionne ?", student_data.get("solution_how", "")),
        ("Pourquoi c'est different ?", student_data.get("solution_why_different", "")),
    ]
    story.extend(build_section_block(2, "La Solution", s2_fields, styles))

    # Section 3 - Votre differenciation
    s3_fields = [
        ("Pourquoi vous ?", student_data.get("diff_why_you", "")),
        ("Avantage competitif ?", student_data.get("diff_competitive", "")),
        ("Innovation ?", student_data.get("diff_innovation", "")),
        ("Ancrage territorial ?", student_data.get("diff_territorial", "")),
    ]
    story.extend(build_section_block(3, "Votre Differenciation", s3_fields, styles))

    # Section 4 - Le modele economique
    s4_fields = [
        ("Comment ca genere des revenus ?", student_data.get("model_revenue", "")),
        ("Qui paie ?", student_data.get("model_who_pays", "")),
        ("Logique de viabilite", student_data.get("model_viability", "")),
    ]
    story.extend(build_section_block(4, "Le Modele Economique", s4_fields, styles))

    # Section 5 - Impact et resultats attendus
    s5_fields = [
        ("Emplois crees", student_data.get("impact_jobs", "")),
        ("Impact social", student_data.get("impact_social", "")),
        ("Impact environnemental", student_data.get("impact_environmental", "")),
        ("Indicateurs mesurables", student_data.get("impact_indicators", "")),
    ]
    story.extend(build_section_block(5, "Impact et Resultats Attendus", s5_fields, styles))

    # Section 6 - Les ressources
    s6_fields = [
        ("Ressources logistiques et techniques", student_data.get("resources_logistics", "")),
        ("Competences", student_data.get("resources_skills", "")),
    ]
    story.extend(build_section_block(6, "Les Ressources", s6_fields, styles))

    # Section 7 - Plan de financement
    s7_fields = [
        ("Cout global", student_data.get("finance_total_cost", "")),
        ("Sources de revenus", student_data.get("finance_revenue_sources", "")),
        ("Besoin de financement", student_data.get("finance_funding_need", "")),
        ("Projection synthetique", student_data.get("finance_projection", "")),
    ]
    story.extend(build_section_block(7, "Le Plan de Financement", s7_fields, styles))

    # Section 8 - Ce que vous demandez
    s8_fields = [
        ("Ce que vous demandez", student_data.get("ask_what", "")),
        ("Ce que cela permet de declencher", student_data.get("ask_trigger", "")),
    ]
    story.extend(build_section_block(8, "Ce que Vous Demandez", s8_fields, styles))

    # Closing quote - highlighted
    closing = student_data.get("ask_closing", "")
    if closing and closing.strip():
        safe_closing = (closing.replace("&", "&amp;").replace("<", "&lt;")
                       .replace(">", "&gt;"))
        story.append(Spacer(1, 4 * mm))

        # Decorative quote marks
        quote_text = f'"{safe_closing}"'
        story.append(Paragraph(quote_text, styles["ClosingQuote"]))

        # Gold line under quote
        gold_line = Table([[""]],
                         colWidths=[80 * mm],
                         rowHeights=[1.5])
        gold_line.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), ACCENT_GOLD),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ]))
        story.append(gold_line)

    doc.build(story)
    return filepath
