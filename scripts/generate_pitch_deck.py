import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas

class PitchDeckNumberedCanvas(canvas.Canvas):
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
            return
        self.saveState()
        
        # Header line & text
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor("#0F4C3A"))
        self.drawString(54, 750, "KWAVUKO COMMUNICATIONS | NCST ENTERPRISE INCUBATION PLATFORM")
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))
        self.drawRightString(612 - 54, 750, "Executive Pitch & Implementation Playbook")
        self.setStrokeColor(colors.HexColor("#CBD5E1"))
        self.setLineWidth(0.5)
        self.line(54, 742, 612 - 54, 742)
        
        # Footer line & text
        self.line(54, 45, 612 - 54, 45)
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#475569"))
        self.drawString(54, 32, "Commercial Presentation for Northern Cape SMME Trust (NCST)")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(612 - 54, 32, page_str)
        self.restoreState()

def build_pitch_deck(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    c_primary = colors.HexColor("#0F4C3A")   # NCST Emerald
    c_secondary = colors.HexColor("#0F172A") # Navy
    c_accent = colors.HexColor("#00BCD4")    # Kwavuko Cyan
    c_pink = colors.HexColor("#E91E8C")      # Kwavuko Pink

    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=23,
        leading=27,
        textColor=c_secondary,
        spaceAfter=6
    )

    subtitle_style = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#334155"),
        spaceAfter=14
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=c_primary,
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=c_secondary,
        spaceBefore=8,
        spaceAfter=4,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12.5,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=5
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12.5,
        textColor=colors.HexColor("#1E293B"),
        leftIndent=14,
        spaceAfter=3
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
        story.append(Spacer(1, 12))

    story.append(Paragraph("EXECUTIVE PITCH DECK &amp; IMPLEMENTATION PLAYBOOK", title_style))
    story.append(Paragraph("Commercial Proposal &amp; 90-Day Enterprise Rollout for Northern Cape SMME Trust (NCST)", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=3, color=c_primary, spaceBefore=4, spaceAfter=16))

    meta_data = [
        [Paragraph("<b>Target Customer:</b>", body_style), Paragraph("Northern Cape SMME Trust (NCST) — CEO: Letlhogonolo Mathe", body_style)],
        [Paragraph("<b>Presented By:</b>", body_style), Paragraph("<b>Kwavuko Communications &amp; Marketing (Pty) Ltd</b>", body_style)],
        [Paragraph("<b>Slogan &amp; Vision:</b>", body_style), Paragraph("<i>&ldquo;Bolstering The Knowledge And Information Revolution&rdquo;</i>", body_style)],
        [Paragraph("<b>Engineering Partner:</b>", body_style), Paragraph("Boraine Tech (Pty) Ltd (Reg: 2024/407378/07)", body_style)],
        [Paragraph("<b>Strategic Mission:</b>", body_style), Paragraph("Modernize NCST incubation operations from 22 incubated enterprises to 5,000+ SMMEs across Kimberley Hubs &amp; Rural Field Districts.", body_style)],
        [Paragraph("<b>Direct Inquiries:</b>", body_style), Paragraph("074 490 4927 | 076 318 1023 • hello@kwavuko.co.za • www.kwavuko.co.za", body_style)],
    ]
    t_meta = Table(meta_data, colWidths=[120, 384])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F8FAFC")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('LINEBELOW', (0,0), (-1,-2), 0.5, colors.HexColor("#E2E8F0")),
    ]))
    story.append(t_meta)

    story.append(Spacer(1, 15))

    banner_data = [[
        Paragraph(
            "<b>PITCH SUMMARY &amp; VALUE PROPOSITION:</b><br/>"
            "This deck and playbook provide Kwavuko's executive pitch to NCST leadership. It proves that the platform is not conceptual—it is a <b>working, production-ready system</b> that automates incubation, ensures POPIA compliance, manages Walk-In Kiosks, empowers rural EDOs with offline PWA sync, and scales the Trust's development mandate across Manufacturing, ICT, and Renewable Energy.",
            callout_style
        )
    ]]
    t_banner = Table(banner_data, colWidths=[504])
    t_banner.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#ECFDF5")),
        ('BOX', (0,0), (-1,-1), 1.5, c_primary),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_banner)

    story.append(PageBreak())

    # ================= PART 1: THE EXECUTIVE PITCH =================
    story.append(Paragraph("Part 1: The Executive Pitch Deck", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=c_primary, spaceBefore=2, spaceAfter=8))

    story.append(Paragraph("Slide 1: The Strategic Problem Facing NCST", h2_style))
    story.append(Paragraph(
        "NCST currently manages 22 incubated SMMEs across two Kimberley facilities. However, provincial expectations "
        "and funding partners require NCST to scale toward <b>5,000+ SMMEs</b> across the entire Northern Cape. "
        "Manual spreadsheets, paper intake forms, unmetered advisory time, and fragmented field notes cannot scale without severe governance and compliance risks.",
        body_style
    ))
    story.append(Paragraph("• <b>Fragmented Governance:</b> Lack of real-time visibility into enterprise progress, turnover, and job creation.", bullet_style))
    story.append(Paragraph("• <b>Regulatory Exposure:</b> Storing owner IDs, tax numbers, and banking details in unencrypted spreadsheets violates POPIA with heavy statutory penalties.", bullet_style))
    story.append(Paragraph("• <b>Rural Inequity:</b> EDOs visiting rural mines and farming communities face zero-connectivity, losing site telemetry.", bullet_style))

    story.append(Paragraph("Slide 2: The Solution — The NCST Enterprise Incubation Platform", h2_style))
    story.append(Paragraph(
        "Kwavuko Communications &amp; Marketing, in partnership with Boraine Tech, delivers a purpose-built, secure, "
        "cloud-native incubation OS designed specifically for Northern Cape SMME Trust:",
        body_style
    ))

    features_matrix = [
        [Paragraph("<b>Core Capability</b>", body_style), Paragraph("<b>Client Impact / ROI</b>", body_style)],
        [Paragraph("Executive KPI Dashboard", body_style), Paragraph("Instant real-time transparency for CEO, board, and provincial stakeholders on jobs, turnover, and transformation (PDI, women, youth, disability).", body_style)],
        [Paragraph("12-Axis Growth Wheel Radar", body_style), Paragraph("Standardized diagnostic scoring (1–5) that automatically triggers high-priority EDO intervention tasks whenever an SMME scores below 3/5.", body_style)],
        [Paragraph("ROBODT 6-Stage Journey", body_style), Paragraph("Structured milestone tracking from Recruit to Track, with CEO/Manager-only override controls logged to an immutable audit trail.", body_style)],
        [Paragraph("Touchscreen Walk-In Kiosk", body_style), Paragraph("Modern reception experience for Kimberley Hubs A &amp; B, instantly routing walk-ins and WhatsApp inquiries to on-duty EDOs.", body_style)],
        [Paragraph("Offline Field PWA", body_style), Paragraph("IndexedDB local storage allows EDOs in rural districts (De Aar, Upington, Kuruman, Springbok) to capture field data offline and auto-sync.", body_style)],
        [Paragraph("Metered AI Business Studio", body_style), Paragraph("On-demand diagnostics and marketing copy with a R15,000/mo spend cap and officer-reviewed human verification.", body_style)],
    ]
    t_feat = Table(features_matrix, colWidths=[150, 354])
    t_feat.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F4C3A")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_feat)
    story.append(Spacer(1, 8))

    story.append(Paragraph("Slide 3: Demonstrating the Working Software (The Live Demo)", h2_style))
    story.append(Paragraph(
        "Kwavuko can conduct a live 6-minute walkthrough with NCST leadership:",
        body_style
    ))
    story.append(Paragraph("1. <b>Executive Dashboard (1 min):</b> Show 22 synthetic SMMEs, turnover (R3.56M/mo), jobs (230), and PDI/Women/Youth progress.", bullet_style))
    story.append(Paragraph("2. <b>POPIA Role Switcher (1 min):</b> Switch from CEO to EDO and show sensitive ID and banking details automatically mask.", bullet_style))
    story.append(Paragraph("3. <b>Growth Wheel Radar (1.5 min):</b> Adjust scores on the 12-axis radar, save, and show the automatic EDO task generation.", bullet_style))
    story.append(Paragraph("4. <b>Kiosk &amp; Field PWA (1.5 min):</b> Check in a visitor at the kiosk and queue an offline site note, syncing it with one click.", bullet_style))
    story.append(Paragraph("5. <b>Metered AI Studio (1 min):</b> Generate an officer-reviewed business health diagnostic within monthly ZAR spend limits.", bullet_style))

    story.append(PageBreak())

    # ================= PART 2: THE IMPLEMENTATION PLAYBOOK =================
    story.append(Paragraph("Part 2: The Full Implementation Playbook", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=c_primary, spaceBefore=2, spaceAfter=8))
    story.append(Paragraph(
        "A structured, risk-free 90-day deployment methodology ensuring seamless staff adoption and POPIA certification.",
        body_style
    ))

    # Phase Table
    phases_data = [
        [Paragraph("<b>Phase &amp; Timeline</b>", body_style), Paragraph("<b>Key Activities &amp; Milestones</b>", body_style), Paragraph("<b>Deliverables</b>", body_style)],
        [
            Paragraph("<b>Phase 1: Mobilization &amp; Staging</b><br/>(Days 1 – 15)", body_style),
            Paragraph("• Stakeholder alignment meeting with CEO Letlhogonolo Mathe.<br/>• Configure staging tenant &amp; import current 22 SMME profiles.<br/>• Finalize custom NCST brand assets &amp; staff user accounts.<br/>• Setup initial EDO rosters for Hub A &amp; Hub B.", body_style),
            Paragraph("• Active Staging Portal<br/>• 22 SMMEs Ingested<br/>• User Accounts Issued", body_style)
        ],
        [
            Paragraph("<b>Phase 2: EDO Training &amp; Kiosk Go-Live</b><br/>(Days 16 – 35)", body_style),
            Paragraph("• Conduct 2 hands-on workshops for 20+ EDOs on Growth Wheel, SYB, and offline mobile PWA logging.<br/>• Mount touchscreen tablets at Hub A and Hub B reception desks.<br/>• Go live with visitor kiosk check-ins and EDO routing.", body_style),
            Paragraph("• 20+ Trained EDOs<br/>• 2 Operational Kiosks<br/>• Training Certificates", body_style)
        ],
        [
            Paragraph("<b>Phase 3: Rural Outreach &amp; Field Sync</b><br/>(Days 36 – 60)", body_style),
            Paragraph("• Pilot mobile PWA across Pixley ka Seme, ZF Mgcawu, JTG, and Namakwa rural field operations.<br/>• Verify IndexedDB offline note capture and central data syncing.<br/>• Activate EDO conflict-checked calendars &amp; billable tracking.", body_style),
            Paragraph("• 4 Rural Districts Active<br/>• Verified Offline Sync<br/>• Calendar Booking Live", body_style)
        ],
        [
            Paragraph("<b>Phase 4: AWS Cape Town POPIA Cutover</b><br/>(Days 61 – 75)", body_style),
            Paragraph("• Provision AWS Cape Town (<code>af-south-1</code>) RDS PostgreSQL, S3 document storage, and ECS container cluster.<br/>• Execute zero-rewrite database migration (<code>pg_dump</code> &rarr; <code>pg_restore</code>).<br/>• Establish ERPNext v16 API connectors for GL and procurement.", body_style),
            Paragraph("• AWS af-south-1 Production<br/>• In-Country POPIA Storage<br/>• ERPNext Integration", body_style)
        ],
        [
            Paragraph("<b>Phase 5: Executive Handover &amp; SLA</b><br/>(Days 76 – 90)", body_style),
            Paragraph("• Executive briefing and governance dashboard sign-off.<br/>• Handover of system manuals and administrative root credentials.<br/>• Activation of Kwavuko 12-month Maintenance &amp; Support SLA.", body_style),
            Paragraph("• Formal Handover Sign-off<br/>• Executive Acceptance<br/>• Active 12-Mo SLA", body_style)
        ],
    ]
    t_phases = Table(phases_data, colWidths=[100, 264, 140])
    t_phases.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_phases)
    story.append(Spacer(1, 10))

    story.append(Paragraph("Change Management &amp; Staff Adoption Rules", h2_style))
    story.append(Paragraph("1. <b>'No Lost Records' Rule:</b> EDO field allowances and session claims are automatically tied to completed platform calendar entries and Growth Wheel assessments.", bullet_style))
    story.append(Paragraph("2. <b>Weekly Review Standups:</b> Programme Managers utilize the ROBODT board during Monday operational standups to review stage-gate progress.", bullet_style))
    story.append(Paragraph("3. <b>Immediate Value for SMMEs:</b> Incubated businesses immediately receive professional 12-axis radar diagrams and AI-generated brand kits, driving trust and collaboration.", bullet_style))

    story.append(PageBreak())

    # ================= PART 3: COMMERCIAL & INVESTMENT PROPOSAL =================
    story.append(Paragraph("Part 3: Commercial Model &amp; Investment Schedule", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=c_primary, spaceBefore=2, spaceAfter=8))
    story.append(Paragraph(
        "Kwavuko Communications &amp; Marketing offers a transparent, milestone-driven investment structure tailored to public trust funding frameworks:",
        body_style
    ))

    pricing_data = [
        [Paragraph("<b>Component</b>", body_style), Paragraph("<b>Scope &amp; Inclusions</b>", body_style), Paragraph("<b>Billing Model</b>", body_style)],
        [
            Paragraph("<b>Enterprise License &amp; Core Engine</b>", body_style),
            Paragraph("Turnkey NCST platform deployment, PostgreSQL RLS, unlimited SMME capacity (scaling 22 to 5,000+), unlimited staff accounts.", body_style),
            Paragraph("Fixed Enterprise License", body_style)
        ],
        [
            Paragraph("<b>Kiosk &amp; Field PWA Rollout</b>", body_style),
            Paragraph("Hardware provisioning guidance, touchscreen reception configuration at Kimberley Hub A &amp; B, offline PWA setup for 20+ EDOs.", body_style),
            Paragraph("Implementation Milestone", body_style)
        ],
        [
            Paragraph("<b>Staff Training &amp; Change Workshops</b>", body_style),
            Paragraph("Two comprehensive onsite training workshops in Kimberley for EDOs, Receptionists, and Programme Managers, including user manuals.", body_style),
            Paragraph("Professional Services", body_style)
        ],
        [
            Paragraph("<b>AWS Cape Town Cutover &amp; ERP Connect</b>", body_style),
            Paragraph("Full cloud migration to AWS Cape Town (af-south-1), POPIA data residency certification, ERPNext v16 accounting/GL adapter setup.", body_style),
            Paragraph("Cutover Milestone", body_style)
        ],
        [
            Paragraph("<b>Annual Support &amp; Maintenance (SLA)</b>", body_style),
            Paragraph("99.9% uptime guarantee, monthly database backups, security patches, AI spend monitoring, and continuous technical helpdesk.", body_style),
            Paragraph("Monthly / Annual Retainer", body_style)
        ],
    ]
    t_pricing = Table(pricing_data, colWidths=[130, 254, 120])
    t_pricing.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#0F4C3A")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_pricing)
    story.append(Spacer(1, 12))

    story.append(Paragraph("Actionable Next Steps for Presentation to NCST", h2_style))
    story.append(Paragraph("1. <b>Schedule 30-Minute Executive Demo:</b> Invite CEO Letlhogonolo Mathe and executive team to view the live online MVP.", bullet_style))
    story.append(Paragraph("2. <b>Conduct Role-Switching Demonstration:</b> Highlight strict POPIA masking and the Growth Wheel radar auto-tasks live in the meeting.", bullet_style))
    story.append(Paragraph("3. <b>Submit Formal Proposal &amp; Playbook:</b> Deliver this signed playbook and commercial quotation to the Trust board.", bullet_style))
    story.append(Paragraph("4. <b>Initiate Phase 1 Onboarding:</b> Execute agreement and commence Phase 1 staging ingestion.", bullet_style))

    story.append(Spacer(1, 15))

    # Contact Box
    contact_box = [
        [
            Paragraph("<b>KWAVUKO COMMUNICATIONS &amp; MARKETING (PTY) LTD</b>", ParagraphStyle('B1', parent=body_style, fontName='Helvetica-Bold', textColor=c_primary)),
            Paragraph("<b>OFFICIAL PRESENTATION ENQUIRIES</b>", ParagraphStyle('B2', parent=body_style, fontName='Helvetica-Bold', textColor=c_secondary))
        ],
        [
            Paragraph("Headquarters: 182 Du Toitspan Road, Kimberley, 8300<br/>PlusCode: 7Q2G+JH | Northern Cape, South Africa<br/>Web: <b>www.kwavuko.co.za</b>", body_style),
            Paragraph("Phone: <b>074 490 4927 | 076 318 1023</b><br/>Email: <b>hello@kwavuko.co.za</b><br/>Technical Partner: <b>Boraine Tech (Pty) Ltd</b>", body_style)
        ]
    ]
    t_cbox = Table(contact_box, colWidths=[250, 254])
    t_cbox.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F1F5F9")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#94A3B8")),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('LINEBELOW', (0,0), (-1,0), 0.5, colors.HexColor("#CBD5E1")),
    ]))
    story.append(t_cbox)

    doc.build(story, canvasmaker=PitchDeckNumberedCanvas)

if __name__ == "__main__":
    out_dir = r"c:\Users\BORAINE TECH\Downloads\NCST\docs"
    os.makedirs(out_dir, exist_ok=True)
    out_pdf = os.path.join(out_dir, "NCST_Executive_Pitch_And_Implementation_Playbook.pdf")
    build_pitch_deck(out_pdf)
    print(f"Generated Pitch Deck: {out_pdf}")
