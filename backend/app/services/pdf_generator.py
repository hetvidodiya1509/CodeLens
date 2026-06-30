import html
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, Preformatted
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from datetime import datetime

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to dynamically compute and render 'Page X of Y' page numbers,
    along with running headers and footers on every page.
    """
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

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor("#7c3aed")) # Brand color violet
        
        # Header (Top)
        self.drawString(54, 750, "AI CODE EXPLAINER PRO")
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748b")) # Slate 500
        self.drawRightString(letter[0] - 54, 750, "TECHNICAL REPORT")
        
        # Divider Line
        self.setStrokeColor(colors.HexColor("#e2e8f0"))
        self.setLineWidth(0.75)
        self.line(54, 742, letter[0] - 54, 742)
        
        # Footer (Bottom)
        self.line(54, 55, letter[0] - 54, 55)
        page_text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(letter[0] - 54, 42, page_text)
        self.drawString(54, 42, f"Generated on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | Confidential")
        self.restoreState()

def _escape(text: str) -> str:
    """Escapes XML special characters for safety in ReportLab Paragraph tags."""
    if not text:
        return ""
    return html.escape(str(text))

def generate_pdf_report(analysis_data: dict) -> bytes:
    """
    Builds a beautifully styled PDF document from analysis data.
    Returns the compiled file bytes.
    """
    buffer = BytesIO()
    
    # 0.75 in (54 points) margins
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=72,
        bottomMargin=72
    )

    styles = getSampleStyleSheet()
    
    # Define custom elements & color scheme
    primary_color = colors.HexColor("#6d28d9")   # Violet 700
    dark_neutral = colors.HexColor("#0f172a")    # Slate 900
    text_color = colors.HexColor("#334155")      # Slate 700
    code_bg = colors.HexColor("#f8fafc")         # Slate 50
    code_border = colors.HexColor("#cbd5e1")     # Slate 300
    
    # Modify/create styles
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=24,
        leading=28,
        textColor=primary_color,
        alignment=0, # Left-aligned
        spaceAfter=15
    )
    
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#475569"),
        spaceAfter=20
    )

    h1_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=14,
        leading=18,
        textColor=primary_color,
        spaceBefore=15,
        spaceAfter=8,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        "ReportBody",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=14,
        textColor=text_color,
        spaceAfter=8
    )

    code_pre_style = ParagraphStyle(
        "CodePre",
        fontName="Courier",
        fontSize=8,
        leading=10,
        textColor=dark_neutral,
    )
    
    story = []

    # 1. Header Details
    story.append(Spacer(1, 10))
    story.append(Paragraph("Code Analysis Report", title_style))
    
    lang_label = _escape(analysis_data.get("language", "Unknown")).upper()
    file_name = _escape(analysis_data.get("fileName", "Pasted Code"))
    meta_text = f"<b>File:</b> {file_name} | <b>Language:</b> {lang_label} | <b>Date:</b> {datetime.now().strftime('%B %d, %Y')}"
    story.append(Paragraph(meta_text, subtitle_style))
    story.append(Spacer(1, 10))

    # 2. original code block
    story.append(Paragraph("Original Code Snippet", h1_style))
    code_raw = analysis_data.get("originalCode", "")
    # Limit displayed code lines in PDF to avoid excessive pages
    code_lines = code_raw.splitlines()
    if len(code_lines) > 50:
        code_disp = "\n".join(code_lines[:50]) + "\n\n... [Code truncated for PDF layout. View complete source in application] ..."
    else:
        code_disp = code_raw

    escaped_code = _escape(code_disp)
    code_flow = Preformatted(escaped_code, code_pre_style)
    
    # Wrap in a box Table
    code_table = Table([[code_flow]], colWidths=[doc.width])
    code_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), code_bg),
        ('BOX', (0,0), (-1,-1), 0.5, code_border),
        ('PADDING', (0,0), (-1,-1), 10),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(code_table)
    story.append(Spacer(1, 15))

    # 3. Explanation Summary
    story.append(Paragraph("1. Code Explanation & Summary", h1_style))
    expl = analysis_data.get("explanation", {})
    summary_text = _escape(expl.get("summary", "No explanation summary available."))
    story.append(Paragraph(summary_text, body_style))
    
    # Concepts Used
    concepts = expl.get("concepts", [])
    if concepts:
        concept_list = ", ".join([f"<b>{_escape(c)}</b>" for c in concepts])
        story.append(Paragraph(f"<b>Core Programming Concepts:</b> {concept_list}", body_style))
    story.append(Spacer(1, 15))

    # 4. Bug Detection Table
    story.append(Paragraph("2. Bug & Security Detection", h1_style))
    bugs = analysis_data.get("bugs", [])
    if not bugs:
        story.append(Paragraph("No logic bugs or security issues detected in the source code.", body_style))
    else:
        # Table columns: Line, Severity, Issue, Remediation
        table_data = [["Line", "Severity", "Issue Details", "Remediation"]]
        for bug in bugs:
            line = str(bug.get("line") or "N/A")
            severity = str(bug.get("severity") or "Low")
            issue = str(bug.get("issue") or "")
            remedy = str(bug.get("remediation") or "")
            table_data.append([
                Paragraph(f"<b>{_escape(line)}</b>", body_style),
                Paragraph(f"<b>{_escape(severity)}</b>", body_style),
                Paragraph(_escape(issue), body_style),
                Paragraph(_escape(remedy), body_style)
            ])
            
        bug_table = Table(table_data, colWidths=[40, 50, 180, 230])
        bug_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), primary_color),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#f8fafc")]),
            ('PADDING', (0,0), (-1,-1), 6),
        ]))
        # Change header text color in table styles
        for i in range(len(table_data[0])):
            bug_table.setStyle(TableStyle([
                ('TEXTCOLOR', (i,0), (i,0), colors.white),
            ]))
        story.append(bug_table)
    story.append(Spacer(1, 15))

    # Page break for complexity and optimizations
    story.append(PageBreak())

    # 5. Optimization Suggestions
    story.append(Paragraph("3. Optimization Suggestions", h1_style))
    optims = analysis_data.get("optimizations", [])
    if not optims:
        story.append(Paragraph("No performance or readability optimizations recommended for this code snippet.", body_style))
    else:
        for idx, opt in enumerate(optims):
            desc = _escape(opt.get("description", ""))
            impact = _escape(opt.get("impact", "Low"))
            story.append(Paragraph(f"<b>Suggestion {idx+1} (Impact: {impact}):</b> {desc}", body_style))
            
            orig = _escape(opt.get("original", ""))
            imp = _escape(opt.get("improved", ""))
            
            diff_data = [
                [Paragraph("<b>Original Code:</b>", body_style), Paragraph("<b>Optimized Code:</b>", body_style)],
                [Preformatted(orig, code_pre_style), Preformatted(imp, code_pre_style)]
            ]
            diff_table = Table(diff_data, colWidths=[doc.width/2.0, doc.width/2.0])
            diff_table.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f1f5f9")),
                ('BOX', (0,0), (-1,-1), 0.5, code_border),
                ('VALIGN', (0,0), (-1,-1), 'TOP'),
                ('PADDING', (0,0), (-1,-1), 8),
            ]))
            story.append(diff_table)
            story.append(Spacer(1, 10))
    story.append(Spacer(1, 10))

    # 6. Complexity Analysis
    story.append(Paragraph("4. Algorithmic Complexity Analysis", h1_style))
    complex_data = analysis_data.get("complexity", {})
    t_comp = _escape(complex_data.get("time", "N/A"))
    s_comp = _escape(complex_data.get("space", "N/A"))
    reason = _escape(complex_data.get("reasoning", "No complexity details provided."))
    
    comp_card_data = [
        [Paragraph(f"<b>Time Complexity:</b> {t_comp}", body_style), 
         Paragraph(f"<b>Space Complexity:</b> {s_comp}", body_style)],
        [Paragraph(f"<b>Reasoning:</b> {reason}", body_style), ""]
    ]
    comp_table = Table(comp_card_data, colWidths=[doc.width/2.0, doc.width/2.0])
    comp_table.setStyle(TableStyle([
        ('SPAN', (0,1), (1,1)), # Merge reasoning column row
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#fdfdfd")),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor("#ddd6fe")), # Soft purple border
        ('PADDING', (0,0), (-1,-1), 10),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(comp_table)
    story.append(Spacer(1, 15))

    # 7. Documentation
    doc_code = analysis_data.get("documentation", "")
    if doc_code:
        story.append(Paragraph("5. Auto-Generated Code Documentation", h1_style))
        escaped_doc = _escape(doc_code)
        doc_flow = Preformatted(escaped_doc, code_pre_style)
        doc_table = Table([[doc_flow]], colWidths=[doc.width])
        doc_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), code_bg),
            ('BOX', (0,0), (-1,-1), 0.5, code_border),
            ('PADDING', (0,0), (-1,-1), 10),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ]))
        story.append(doc_table)

    # Build the document
    doc.build(story, canvasmaker=NumberedCanvas)
    
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
