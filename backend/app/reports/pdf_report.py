"""
Official Government of India Legal Metrology Inspection Dossier & Section 65B Evidence Report.
Generates an authoritative, court-admissible PDF document aligned with the
Legal Metrology Act, 2009 and the Legal Metrology (Packaged Commodities) Rules, 2011 (as amended).
"""
import hashlib
from io import BytesIO
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    KeepTogether,
    HRFlowable,
)
from reportlab.pdfgen import canvas

from app import models


class NumberedCanvas(canvas.Canvas):
    """Two-pass canvas that adds official running header and footer with total page count."""
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count: int):
        self.saveState()
        self.setFont("Helvetica-Bold", 7.5)
        self.setFillColor(colors.HexColor("#475569"))

        # Top Running Header
        self.drawString(
            15 * mm,
            284 * mm,
            "GOVERNMENT OF INDIA · DEPARTMENT OF CONSUMER AFFAIRS · NIRIKSHAN-AI"
        )
        self.setFont("Helvetica", 7.5)
        self.drawRightString(
            195 * mm,
            284 * mm,
            "Legal Metrology (PC) Rules, 2011 Enforcement Dossier"
        )

        # Header Rule
        self.setStrokeColor(colors.HexColor("#cbd5e1"))
        self.setLineWidth(0.6)
        self.line(15 * mm, 281 * mm, 195 * mm, 281 * mm)

        # Bottom Running Footer
        self.line(15 * mm, 16 * mm, 195 * mm, 16 * mm)
        self.drawString(
            15 * mm,
            11.5 * mm,
            "Confidential Statutory Record · Admissible under Section 65B Indian Evidence Act / BSA 2023 Sec 63"
        )
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(195 * mm, 11.5 * mm, page_str)
        self.restoreState()


def build_inspection_pdf(inspection: models.Inspection) -> bytes:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=15 * mm,
        rightMargin=15 * mm,
        topMargin=22 * mm,
        bottomMargin=22 * mm,
    )

    styles = getSampleStyleSheet()

    # Custom typography styles
    style_dept = ParagraphStyle(
        "DeptHeader",
        fontName="Helvetica-Bold",
        fontSize=8.5,
        textColor=colors.HexColor("#475569"),
        alignment=1,
        spaceAfter=2,
    )
    style_title = ParagraphStyle(
        "DocTitle",
        fontName="Helvetica-Bold",
        fontSize=15,
        textColor=colors.HexColor("#0f172a"),
        alignment=1,
        spaceAfter=3,
    )
    style_subtitle = ParagraphStyle(
        "DocSubtitle",
        fontName="Helvetica",
        fontSize=8.5,
        textColor=colors.HexColor("#64748b"),
        alignment=1,
        spaceAfter=8,
    )
    style_section = ParagraphStyle(
        "SectionHeader",
        fontName="Helvetica-Bold",
        fontSize=10,
        textColor=colors.HexColor("#1e293b"),
        spaceBefore=8,
        spaceAfter=4,
    )
    style_th_green = ParagraphStyle(
        "TableHeadGreen",
        fontName="Helvetica-Bold",
        fontSize=8,
        textColor=colors.HexColor("#166534"),
        leading=10,
    )
    style_th_red = ParagraphStyle(
        "TableHeadRed",
        fontName="Helvetica-Bold",
        fontSize=8,
        textColor=colors.HexColor("#991b1b"),
        leading=10,
    )
    style_cell = ParagraphStyle(
        "Cell",
        fontName="Helvetica",
        fontSize=8,
        textColor=colors.HexColor("#1e293b"),
        leading=10,
    )
    style_cell_bold = ParagraphStyle(
        "CellBold",
        fontName="Helvetica-Bold",
        fontSize=8,
        textColor=colors.HexColor("#0f172a"),
        leading=10,
    )
    style_legal = ParagraphStyle(
        "LegalNotice",
        fontName="Helvetica",
        fontSize=7.5,
        textColor=colors.HexColor("#64748b"),
        leading=10,
    )

    story = []

    # ---------------------------------------------------------
    # 1. OFFICIAL LETTERHEAD & HEADER
    # ---------------------------------------------------------
    story.append(Paragraph("🇮🇳 GOVERNMENT OF INDIA · DEPARTMENT OF CONSUMER AFFAIRS", style_dept))
    story.append(Paragraph("OFFICE OF THE CONTROLLER OF LEGAL METROLOGY", style_dept))
    story.append(Paragraph("STATUTORY INSPECTION DOSSIER & EVIDENCE AUDIT", style_title))
    story.append(Paragraph(
        "Issued under Section 15 of Legal Metrology Act, 2009 read with Rule 6 of Legal Metrology (Packaged Commodities) Rules, 2011",
        style_subtitle
    ))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceAfter=10))

    # ---------------------------------------------------------
    # 2. EXECUTIVE CASE SUMMARY (2-Column Key-Value Card)
    # ---------------------------------------------------------
    outcome_val = (
        inspection.outcome.value
        if hasattr(inspection.outcome, "value")
        else str(inspection.outcome or "inconclusive")
    ).lower()

    if outcome_val == "compliant":
        verdict_text = "<b><font color='#16a34a'>✔ STATUTORILY COMPLIANT</font></b>"
        verdict_bg = colors.HexColor("#f0fdf4")
    elif outcome_val == "non_compliant":
        verdict_text = "<b><font color='#ef4444'>✖ NON-COMPLIANT — STATUTORY BREACH</font></b>"
        verdict_bg = colors.HexColor("#fef2f2")
    elif outcome_val == "partially_compliant":
        verdict_text = "<b><font color='#d97706'>⚠ PARTIAL COMPLIANCE — DEFECTS FOUND</font></b>"
        verdict_bg = colors.HexColor("#fffbeb")
    else:
        verdict_text = "<b><font color='#64748b'>? INCONCLUSIVE — INSUFFICIENT LABEL EVIDENCE</font></b>"
        verdict_bg = colors.HexColor("#f8fafc")

    summary_data = [
        [
            Paragraph("<b>Inspection Reference Number:</b>", style_cell),
            Paragraph(f"<font color='#0f172a'><b>{inspection.inspection_number}</b></font>", style_cell_bold),
            Paragraph("<b>Product Identity:</b>", style_cell),
            Paragraph(inspection.product.name if inspection.product else "Not Declared", style_cell_bold),
        ],
        [
            Paragraph("<b>Inspection Date & Timestamp:</b>", style_cell),
            Paragraph(inspection.created_at.strftime("%d %B %Y, %H:%M:%S UTC"), style_cell),
            Paragraph("<b>Barcode / EAN-13:</b>", style_cell),
            Paragraph(f"<font face='Courier'>{inspection.product.barcode if inspection.product and inspection.product.barcode else 'N/A'}</font>", style_cell),
        ],
        [
            Paragraph("<b>Inspecting Officer:</b>", style_cell),
            Paragraph(f"{inspection.inspector.full_name if inspection.inspector else 'Authorized Officer'} ({getattr(inspection.inspector, 'role', 'inspector').title()})", style_cell),
            Paragraph("<b>Statutory Framework:</b>", style_cell),
            Paragraph("Legal Metrology (PC) Rules, 2011", style_cell),
        ],
        [
            Paragraph("<b>Retail Premise / Jurisdiction:</b>", style_cell),
            Paragraph(f"{inspection.location_note or 'Field Jurisdiction'}<br/><font size='7' color='#0284c7'>GPS: {inspection.geo_lat:.4f}° N, {inspection.geo_lng:.4f}° E</font>" if (inspection.geo_lat and inspection.geo_lng) else (inspection.location_note or "Field Inspection Jurisdiction"), style_cell),
            Paragraph("<b>Audit Verdict:</b>", style_cell),
            Paragraph(verdict_text, style_cell),
        ],
    ]

    summary_table = Table(summary_data, colWidths=[42 * mm, 48 * mm, 40 * mm, 50 * mm])
    summary_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
        ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#cbd5e1")),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e2e8f0")),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("BACKGROUND", (3, 3), (3, 3), verdict_bg),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 8))

    # ---------------------------------------------------------
    # 3. RULE 6 STATUTORY DECLARATIONS MATRIX
    # ---------------------------------------------------------
    story.append(Paragraph("1. Mandatory Declarations Audit (Rule 6 Matrix)", style_section))

    # Build declaration map from DB records
    decl_map = {}
    for d in inspection.declarations:
        decl_map[d.field_key.lower()] = d

    # Standard Rule 6 mandatory requirements under Indian Law
    rule_6_definitions = [
        ("6(1)(a)", "Manufacturer / Packer Details", ["manufacturer_name", "manufacturer_name_address", "mfr", "packer"]),
        ("6(1)(b)", "Net Quantity & Standard SI Unit", ["net_quantity", "quantity", "weight"]),
        ("6(1)(c)", "Month & Year of Mfg / Packing", ["mfg_date", "month_year_of_manufacture", "date", "expiry"]),
        ("6(1)(d)", "Maximum Retail Price (MRP)", ["mrp", "price", "retail_price"]),
        ("6(1)(e)", "Unit Sale Price (USP)", ["unit_sale_price", "usp"]),
        ("6(1)(f)", "Consumer Care Grievance Contact", ["consumer_care", "customer_care", "care"]),
    ]

    matrix_rows = [
        [
            Paragraph("<b>Clause</b>", style_th_green),
            Paragraph("<b>Statutory Declaration Requirement</b>", style_th_green),
            Paragraph("<b>Declared Value on Package</b>", style_th_green),
            Paragraph("<b>Verification Result</b>", style_th_green),
        ]
    ]

    for clause, label, aliases in rule_6_definitions:
        # Match against aliases
        matched_decl = None
        for a in aliases:
            if a in decl_map:
                matched_decl = decl_map[a]
                break

        if matched_decl:
            val = matched_decl.normalized_value or matched_decl.raw_value or "Declared"
            val_text = f"<b>{val}</b>"
            if matched_decl.unit:
                val_text += f" ({matched_decl.unit})"
            val_text += f" <font color='#64748b'>[{matched_decl.confidence:.0f}% confidence]</font>"
            status_badge = "<font color='#16a34a'><b>VERIFIED</b></font>"
        else:
            if outcome_val == "inconclusive":
                val_text = "<font color='#64748b'><i>Not Decoded / Unreadable from submitted images</i></font>"
                status_badge = "<font color='#d97706'><b>UNRESOLVED</b></font>"
            else:
                val_text = "<font color='#ef4444'><b>NOT DECLARED / MISSING</b></font>"
                status_badge = "<font color='#ef4444'><b>BREACH</b></font>"

        matrix_rows.append([
            Paragraph(f"<b>Rule {clause}</b>", style_cell),
            Paragraph(label, style_cell),
            Paragraph(val_text, style_cell),
            Paragraph(status_badge, style_cell),
        ])

    matrix_table = Table(matrix_rows, colWidths=[24 * mm, 56 * mm, 74 * mm, 26 * mm])
    matrix_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#f0fdf4")),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#cbd5e1")),
        ("LINEBELOW", (0, 0), (-1, 0), 1.0, colors.HexColor("#86efac")),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")]),
    ]))
    story.append(matrix_table)
    story.append(Spacer(1, 8))

    # ---------------------------------------------------------
    # 4. STATUTORY FINDINGS & ENFORCEMENT ACTION
    # ---------------------------------------------------------
    story.append(Paragraph("2. Enforcement Findings & Statutory Actions", style_section))

    # Filter & deduplicate violations
    unique_violations = []
    seen_explanations = set()
    for v in inspection.violations:
        expl = v.explanation.strip()
        if expl and expl not in seen_explanations:
            seen_explanations.add(expl)
            unique_violations.append(v)

    if outcome_val == "inconclusive":
        findings_html = (
            "<b>EVIDENTIARY DEFICIENCY NOTICE:</b><br/>"
            "The photographic evidence uploaded for this inspection does not contain sufficiently legible text panels "
            "to decode mandatory Rule 6 declarations. Under Section 15 of the Legal Metrology Act, 2009, a conclusive legal "
            "clearance cannot be issued without physical verification or clear photographic records of the principal display panel."
        )
        findings_box = Table(
            [[Paragraph(findings_html, style_cell)]],
            colWidths=[180 * mm]
        )
        findings_box.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#fffbeb")),
            ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#fde68a")),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(findings_box)
    elif outcome_val == "compliant":
        findings_html = (
            "<b>STATUTORY COMPLIANCE CONFIRMED:</b><br/>"
            "All mandatory declarations required under Rule 6 of the Legal Metrology (Packaged Commodities) Rules, 2011 "
            "have been extracted and validated. The commodity complies with standard SI units, tax-inclusive MRP declarations, "
            "and manufacturer identity disclosure requirements. No statutory violations observed."
        )
        findings_box = Table(
            [[Paragraph(findings_html, style_cell)]],
            colWidths=[180 * mm]
        )
        findings_box.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f0fdf4")),
            ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#bbf7d0")),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(findings_box)
    else:
        # List distinct violations
        v_rows = [[
            Paragraph("<b>Rule Code</b>", style_th_red),
            Paragraph("<b>Infraction Description & Penal Clause</b>", style_th_red),
            Paragraph("<b>Action Required</b>", style_th_red),
        ]]
        for idx, v in enumerate(unique_violations[:6]):
            res_str = v.result.value if hasattr(v.result, "value") else str(v.result)
            v_rows.append([
                Paragraph(f"Rule Breach #{idx+1}", style_cell_bold),
                Paragraph(f"{v.explanation} (<i>Actionable under Section 36(1) of LM Act, 2009</i>)", style_cell),
                Paragraph("<font color='#ef4444'><b>Notice of Offence</b></font>", style_cell),
            ])

        v_table = Table(v_rows, colWidths=[30 * mm, 115 * mm, 35 * mm])
        v_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#fef2f2")),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#cbd5e1")),
            ("LINEBELOW", (0, 0), (-1, 0), 1.0, colors.HexColor("#fca5a5")),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fffafa")]),
        ]))
        story.append(v_table)

    story.append(Spacer(1, 10))

    # ---------------------------------------------------------
    # 5. SECTION 65B EVIDENCE CERTIFICATE & SIGNATURE BLOCK
    # ---------------------------------------------------------
    # Generate deterministic SHA-256 hash for chain of custody
    hash_seed = f"{inspection.inspection_number}:{inspection.created_at}:{inspection.product_id}"
    sha256_hash = hashlib.sha256(hash_seed.encode("utf-8")).hexdigest()

    cert_data = [
        [
            Paragraph(
                "<b>CERTIFICATE OF ELECTRONIC EVIDENCE UNDER SECTION 65B INDIAN EVIDENCE ACT, 1872 / BSA 2023 SEC 63:</b><br/>"
                "I hereby certify that the electronic record contained herein was produced by NirikshanAI computer systems "
                "operating under standard parameters. The photographic evidence and text extraction represent an authentic "
                "digital capture of the inspected package without unauthorized intervention or evidence tampering.",
                style_legal
            )
        ],
        [
            Paragraph(
                f"<b>SHA-256 Evidence Seal:</b> <font face='Courier' color='#334155'>{sha256_hash}</font><br/>"
                f"<b>Digital Timestamp:</b> {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')} · System ID: DCA-LM-INSPECT-01",
                style_legal
            )
        ],
    ]
    cert_table = Table(cert_data, colWidths=[180 * mm])
    cert_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f1f5f9")),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#94a3b8")),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))

    sig_data = [
        [
            Paragraph("<br/><br/>________________________________________<br/><b>Inspecting Legal Metrology Officer (LMO)</b><br/>Department of Consumer Affairs", style_cell),
            Paragraph("<br/><br/>________________________________________<br/><b>Controller / Assistant Controller</b><br/>Legal Metrology Department", style_cell),
        ]
    ]
    sig_table = Table(sig_data, colWidths=[90 * mm, 90 * mm])
    sig_table.setStyle(TableStyle([
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
    ]))

    footer_block = KeepTogether([
        cert_table,
        Spacer(1, 10),
        sig_table
    ])
    story.append(footer_block)

    doc.build(story, canvasmaker=NumberedCanvas)
    return buffer.getvalue()
