import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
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
        if self._pageNumber == 1:
            return  # Suppress on cover page
        self.saveState()
        
        # Header line & text
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor("#0F4C3A"))
        self.drawString(54, 750, "NCST ENTERPRISE INCUBATION & OPERATIONS PLATFORM")
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))
        self.drawRightString(612 - 54, 750, "User Manual & Operator Guide")
        self.setStrokeColor(colors.HexColor("#CBD5E1"))
        self.setLineWidth(0.5)
        self.line(54, 742, 612 - 54, 742)
        
        # Footer line & text
        self.line(54, 45, 612 - 54, 45)
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#475569"))
        self.drawString(54, 32, "Prepared by Kwavuko Communications & Marketing (Pty) Ltd | Boraine Tech")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(612 - 54, 32, page_str)
        self.restoreState()

def build_pdf(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom styles
    c_primary = colors.HexColor("#0F4C3A")   # NCST Emerald
    c_secondary = colors.HexColor("#0F172A") # Navy
    c_accent = colors.HexColor("#00BCD4")    # Kwavuko Cyan
    c_pink = colors.HexColor("#E91E8C")      # Kwavuko Pink

    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=c_secondary,
        spaceAfter=8
    )

    subtitle_style = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#334155"),
        spaceAfter=15
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=19,
        textColor=c_primary,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=c_secondary,
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=6
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#1E293B"),
        leftIndent=15,
        spaceAfter=4
    )

    callout_style = ParagraphStyle(
        'Callout_Text',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor("#0F4C3A")
    )

    story = []

    # ================= COVER PAGE =================
    logo_path = r"c:\Users\BORAINE TECH\Downloads\NCST\public\images\kwavuko-logo.png"
    if os.path.exists(logo_path):
        img = Image(logo_path, width=2.4*inch, height=0.72*inch)
        img.hAlign = 'LEFT'
        story.append(img)
        story.append(Spacer(1, 15))

    story.append(Paragraph("NCST ENTERPRISE INCUBATION &amp; OPERATIONS PLATFORM", title_style))
    story.append(Paragraph("Comprehensive User Manual &amp; Solution Operator Guide", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=3, color=c_primary, spaceBefore=5, spaceAfter=20))

    meta_data = [
        [Paragraph("<b>Document Version:</b>", body_style), Paragraph("1.0 (Production / UAT Release)", body_style)],
        [Paragraph("<b>Target Client:</b>", body_style), Paragraph("Northern Cape SMME Trust (NCST) — CEO: Letlhogonolo Mathe", body_style)],
        [Paragraph("<b>Prepared &amp; Presented By:</b>", body_style), Paragraph("<b>Kwavuko Communications &amp; Marketing (Pty) Ltd</b>", body_style)],
        [Paragraph("<b>Engineering &amp; Architecture:</b>", body_style), Paragraph("Boraine Tech (Pty) Ltd (Reg: 2024/407378/07)", body_style)],
        [Paragraph("<b>Contact &amp; Support:</b>", body_style), Paragraph("074 490 4927 | 076 318 1023 • hello@kwavuko.co.za • www.kwavuko.co.za", body_style)],
        [Paragraph("<b>Headquarters:</b>", body_style), Paragraph("182 Du Toitspan Road, Kimberley, 8300 (PlusCode: 7Q2G+JH)", body_style)],
        [Paragraph("<b>Applicable Mandate:</b>", body_style), Paragraph("Scaling from 22 to 5,000+ SMMEs in Manufacturing, ICT, Renewable Energy with PDI, Women, Youth, and Disability focus.", body_style)],
    ]
    t_meta = Table(meta_data, colWidths=[130, 374])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F8FAFC")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#E2E8F0")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
        ('LINEBELOW', (0,0), (-1,-2), 0.5, colors.HexColor("#E2E8F0")),
    ]))
    story.append(t_meta)

    story.append(Spacer(1, 25))

    callout_data = [[
        Paragraph(
            "<b>COMMERCIAL NOTICE:</b> This software platform is developed and presented by <b>Kwavuko Communications &amp; Marketing (Pty) Ltd</b> "
            "as a turnkey operational system tailored to the Northern Cape SMME Trust's governance, POPIA compliance, and incubation needs. "
            "It delivers real-time portfolio management, ILO Start Your Business diagnostics, 12-axis Growth Wheel radar analysis, ROBODT 6-stage funnel gating, "
            "touchscreen kiosk reception, offline-first field operations, and metered AI business diagnostics.",
            callout_style
        )
    ]]
    t_callout = Table(callout_data, colWidths=[504])
    t_callout.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#ECFDF5")),
        ('BOX', (0,0), (-1,-1), 1.5, c_primary),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_callout)

    story.append(PageBreak())

    # ================= SECTION 1: ARCHITECTURE & ROLES =================
    story.append(Paragraph("1. System Architecture &amp; User Roles (RBAC)", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=c_primary, spaceBefore=2, spaceAfter=8))
    story.append(Paragraph(
        "The platform provides enterprise-grade multi-tenancy and strict Row-Level Security (RLS) under PostgreSQL, "
        "complying fully with South Africa's Protection of Personal Information Act (POPIA).",
        body_style
    ))

    roles_data = [
        [Paragraph("<b>Role</b>", body_style), Paragraph("<b>Key Responsibilities</b>", body_style), Paragraph("<b>POPIA Access Privilege</b>", body_style)],
        [Paragraph("<b>CEO</b>", body_style), Paragraph("High-level executive KPIs, transformation progress, portfolio oversight, and stage-gate override authority.", body_style), Paragraph("Unmasked ID &amp; Banking", body_style)],
        [Paragraph("<b>Programme Manager</b>", body_style), Paragraph("Incubation pipeline tracking, EDO workload assignment, ROBODT stage-gate override approval.", body_style), Paragraph("Unmasked ID &amp; Banking", body_style)],
        [Paragraph("<b>Finance &amp; Compliance</b>", body_style), Paragraph("Tax clearance validation, B-BBEE audits, billable/funded hours review, ERP reconciliation.", body_style), Paragraph("Unmasked ID &amp; Banking", body_style)],
        [Paragraph("<b>EDO (Officer)</b>", body_style), Paragraph("Field visits, Growth Wheel scoring, SYB assessments, calendar sessions, auto-task execution.", body_style), Paragraph("<b>Masked PII</b> (Security by default)", body_style)],
        [Paragraph("<b>Kiosk Operator</b>", body_style), Paragraph("Reception touchscreen management, walk-in/call/WhatsApp logging, visitor routing to EDOs.", body_style), Paragraph("<b>Masked PII</b>", body_style)],
        [Paragraph("<b>SMME Owner / Staff</b>", body_style), Paragraph("Self-service view of own diagnostics, radar chart, upcoming sessions, and assigned tasks.", body_style), Paragraph("<b>Strict Isolation</b> (Own enterprise only)", body_style)],
    ]
    t_roles = Table(roles_data, colWidths=[90, 274, 140])
    t_roles.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F4C3A")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_roles)
    story.append(Spacer(1, 10))

    # ================= SECTION 2: NAVIGATION & MODULES =================
    story.append(Paragraph("2. Module Breakdown &amp; Step-by-Step Instructions", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=c_primary, spaceBefore=2, spaceAfter=8))

    story.append(Paragraph("A. Executive &amp; EDO KPI Command Center (<code>/</code>)", h2_style))
    story.append(Paragraph(
        "The Executive Dashboard aggregates portfolio telemetry across Kimberley Hub A, Kimberley Hub B, and Rural Field Outreach:",
        body_style
    ))
    story.append(Paragraph("• <b>Portfolio Rollups:</b> Total active enterprises, combined monthly turnover in ZAR, direct jobs sustained, and open intervention tasks.", bullet_style))
    story.append(Paragraph("• <b>Transformation Mandate:</b> Percentage tracking for Previously Disadvantaged Individuals (PDIs), Women-owned, Youth-owned, and Persons with Disabilities-owned enterprises.", bullet_style))
    story.append(Paragraph("• <b>ROBODT 6-Stage Funnel:</b> Real-time distribution count across Recruit, Onboard, Build, Operate, Deploy, and Track.", bullet_style))
    story.append(Paragraph("• <b>At-Risk Alerts:</b> Identifies imminent SARS Tax Clearance and B-BBEE certificate expirations.", bullet_style))
    story.append(Paragraph("• <b>AI Budget Safeguard:</b> Shows monthly consumption against the R15,000 ceiling, preventing cost overruns.", bullet_style))

    story.append(Paragraph("B. SMME Master Register &amp; CRM (<code>/smmes</code>)", h2_style))
    story.append(Paragraph(
        "Maintains complete corporate, tax, compliance, and demographic profiles for all enterprises. "
        "Allows full registration with statutory fields, banking data, and mandatory POPIA consent capture.",
        body_style
    ))
    story.append(Paragraph("<b>How to Register a New SMME:</b>", body_style))
    story.append(Paragraph("1. Click the <b>'+ Register SMME'</b> button at the top right of the register.", bullet_style))
    story.append(Paragraph("2. <b>Enterprise Identity:</b> Enter Legal Name, Trading Name, CIPC Registration Number, Sector, Facility (Hub A, Hub B, Rural Outreach), and District.", bullet_style))
    story.append(Paragraph("3. <b>POPIA Identity &amp; Banking:</b> Input Owner Name, 13-digit SA ID Number, and Bank Account Number.", bullet_style))
    story.append(Paragraph("4. <b>Compliance &amp; Demographics:</b> Set SARS Tax Number, VAT Number (if registered), Tax Clearance Expiry, B-BBEE Level, Expiry, Revenue, Staff count, and transformation checkboxes.", bullet_style))
    story.append(Paragraph("5. <b>POPIA Consent:</b> Tick the mandatory informed-consent checkbox. Click <b>'Register Enterprise with POPIA Consent'</b>.", bullet_style))

    story.append(PageBreak())

    # ================= SECTION 3: INCUBATION METHODOLOGY =================
    story.append(Paragraph("C. Incubation Methodology Engine (<code>/incubation</code>)", h2_style))
    story.append(Paragraph(
        "Combines international best practices with local development governance across three specialized toolsets:",
        body_style
    ))

    story.append(Paragraph("<b>1. Elements of Growth Wheel (12-Axis Radar Analysis):</b>", body_style))
    story.append(Paragraph("• Assesses 12 core business dimensions on a 1–5 scale: <i>Governance, Finance, Market, Operations, People, Product, Technology, Strategy, Funding, Legal, Impact, and Sustainability</i>.", bullet_style))
    story.append(Paragraph("• Features a real-time SVG 12-axis Radar Chart that overlays previous version history against current assessment.", bullet_style))
    story.append(Paragraph("• <b>Automated EDO Task Generation:</b> Whenever any dimension scores below threshold (default &lt; 3/5), the engine automatically creates a high-priority EDO intervention task with a 7-day target resolution.", bullet_style))

    story.append(Paragraph("<b>2. ILO Start Your Business (SYB) Diagnostic:</b>", body_style))
    story.append(Paragraph("• Evaluates intake maturity (entity registration, market validation, bookkeeping discipline, operating history, job creation target).", bullet_style))
    story.append(Paragraph("• Calculates a composite score (0–100) and algorithmically places the enterprise into one of 4 tiers: <i>Pre-Incubation, Foundation, Growth, or Scale-Ready</i>.", bullet_style))

    story.append(Paragraph("<b>3. ROBODT 6-Stage Journey &amp; Gating Board:</b>", body_style))
    story.append(Paragraph("• Tracks enterprises along the six-phase journey: <b>Recruit &rarr; Onboard &rarr; Build &rarr; Operate &rarr; Deploy &rarr; Track</b>.", bullet_style))
    story.append(Paragraph("• <b>Gating &amp; Overrides:</b> Standard stage progression checks exit milestones. If fast-tracking is required, CEO or Programme Manager can trigger an <i>Authorized Manager Override</i> by providing an audit rationale, which is permanently logged in the immutable audit trail.", bullet_style))

    story.append(Paragraph("D. Facility Walk-In Kiosk &amp; Service Desk (<code>/kiosk</code>)", h2_style))
    story.append(Paragraph(
        "Designed for touchscreens at Kimberley Hub A &amp; Hub B reception desks:",
        body_style
    ))
    story.append(Paragraph("• <b>Multi-Channel Reception:</b> Logs visits via Walk-In, Phone, Email, or WhatsApp.", bullet_style))
    story.append(Paragraph("• <b>Automatic Routing:</b> Assigns visitor inquiries directly to on-duty EDOs based on facility and sector.", bullet_style))
    story.append(Paragraph("• <b>Live Reception Queue:</b> Monitors visitor status from <i>Waiting &rarr; In Consultation &rarr; Resolved</i>.", bullet_style))

    story.append(Paragraph("E. Master Calendar &amp; Offline Field PWA (<code>/field</code>)", h2_style))
    story.append(Paragraph(
        "Empowers EDOs operating both on-hub and in remote, low-connectivity Northern Cape districts:",
        body_style
    ))
    story.append(Paragraph("• <b>Conflict-Checked Calendar:</b> Prevents double-booking across EDO schedules and categorizes sessions into <i>Funded, Billable, and Internal</i> hours.", bullet_style))
    story.append(Paragraph("• <b>Offline-First IndexedDB Storage:</b> Allows EDOs in zero-signal areas to capture site notes and diagnostics on mobile or tablet. Records are stored locally and sync automatically with the central database when signal is restored.", bullet_style))

    story.append(Paragraph("F. Metered AI Diagnosis &amp; Marketing Studio (<code>/ai-studio</code>)", h2_style))
    story.append(Paragraph(
        "Leverages Google Gemini 2.5 Flash Lite with rigorous safeguards:",
        body_style
    ))
    story.append(Paragraph("• <b>AI Business Health &amp; Early Warning:</b> Synthesizes margin analysis, sector benchmarks, and working capital risk.", bullet_style))
    story.append(Paragraph("• <b>AI Brand &amp; Marketing Kit Studio:</b> Drafts positioning, flyers, and social campaigns for local market penetration.", bullet_style))
    story.append(Paragraph("• <b>Human-in-the-Loop:</b> All generated outputs are explicitly labeled <i>'Officer-Reviewed Recommendation — EDO sign-off required'</i>.", bullet_style))
    story.append(Paragraph("• <b>Metered Usage Ledger:</b> Every API token and message is cost-accounted in ZAR against a strict monthly cap (R15,000).", bullet_style))

    story.append(PageBreak())

    # ================= SECTION 4: GOVERNANCE & POPIA =================
    story.append(Paragraph("3. POPIA Compliance &amp; Regulatory Safeguards", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=c_primary, spaceBefore=2, spaceAfter=8))
    story.append(Paragraph(
        "The platform incorporates built-in technical safeguards to satisfy South Africa's Protection of Personal Information Act (POPIA):",
        body_style
    ))

    popia_points = [
        [Paragraph("<b>Safeguard</b>", body_style), Paragraph("<b>Implementation in Software</b>", body_style)],
        [Paragraph("Informed Consent Capture", body_style), Paragraph("Enforced on SMME creation via digital timestamp (<code>popia_consent_at</code>). Records are immutable without consent.", body_style)],
        [Paragraph("Role-Based PII Masking", body_style), Paragraph("South African ID numbers, tax clearance pins, and banking details are automatically masked (e.g. <code>•••• 4312</code>) for operational staff and EDOs.", body_style)],
        [Paragraph("Strict Tenant &amp; SMME Isolation", body_style), Paragraph("PostgreSQL Row-Level Security (RLS) guarantees SMME owners and staff can never inspect or query any competitor's data.", body_style)],
        [Paragraph("Tamper-Evident Audit Logging", body_style), Paragraph("All sensitive operations, stage overrides, and data access events are logged into an append-only <code>audit_logs</code> table with timestamps and actor roles.", body_style)],
        [Paragraph("Zero-Data Leak Staging", body_style), Paragraph("MVP and demo environments utilize 100% synthetic seed data (22 realistic Northern Cape enterprises) to prevent staging data breaches.", body_style)],
    ]
    t_popia = Table(popia_points, colWidths=[150, 354])
    t_popia.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_popia)

    story.append(Spacer(1, 15))

    # ================= SECTION 5: CONTACT & SUPPORT =================
    story.append(Paragraph("4. Solution Provider Credentials &amp; Commercial Contacts", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=c_primary, spaceBefore=2, spaceAfter=8))
    story.append(Paragraph(
        "For enterprise licensing, customizations, integration with provincial ERP systems (ERPNext v16 / SAP), "
        "or dedicated staff training workshops, contact the authorized commercial partner:",
        body_style
    ))

    vendor_data = [
        [Paragraph("<b>Commercial Partner:</b>", body_style), Paragraph("<b>Kwavuko Communications &amp; Marketing (Pty) Ltd</b>", body_style)],
        [Paragraph("<b>Company Slogan:</b>", body_style), Paragraph("<i>&ldquo;Bolstering The Knowledge And Information Revolution&rdquo;</i>", body_style)],
        [Paragraph("<b>Telephone:</b>", body_style), Paragraph("074 490 4927 | 076 318 1023", body_style)],
        [Paragraph("<b>Direct Email:</b>", body_style), Paragraph("hello@kwavuko.co.za", body_style)],
        [Paragraph("<b>Web Portal:</b>", body_style), Paragraph("www.kwavuko.co.za", body_style)],
        [Paragraph("<b>Physical Address:</b>", body_style), Paragraph("182 Du Toitspan Road, Kimberley, Northern Cape, 8300 (PlusCode: 7Q2G+JH)", body_style)],
        [Paragraph("<b>Technical Partner:</b>", body_style), Paragraph("Boraine Tech (Pty) Ltd (Reg: 2024/407378/07) — Kimberley, Northern Cape", body_style)],
    ]
    t_vendor = Table(vendor_data, colWidths=[140, 364])
    t_vendor.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F8FAFC")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('LINEBELOW', (0,0), (-1,-2), 0.5, colors.HexColor("#E2E8F0")),
    ]))
    story.append(t_vendor)

    # Build PDF
    doc.build(story, canvasmaker=NumberedCanvas)

if __name__ == "__main__":
    out_dir = r"c:\Users\BORAINE TECH\Downloads\NCST\docs"
    os.makedirs(out_dir, exist_ok=True)
    out_pdf = os.path.join(out_dir, "NCST_Platform_User_Manual.pdf")
    build_pdf(out_pdf)
    print(f"Generated: {out_pdf}")
