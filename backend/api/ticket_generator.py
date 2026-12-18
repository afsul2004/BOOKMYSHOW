import os
import io
import qrcode
from io import BytesIO
from django.conf import settings
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image as RLImage, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def generate_qr_code_image(data_text):
    """Generates a PIL Image of a QR code containing data_text."""
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=8,
        border=2,
    )
    qr.add_data(data_text)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#000000", back_color="#ffffff")
    return img

def generate_ticket_pdf_bytes(booking, ticket):
    """
    Generates a professional cinema boarding-pass style PDF ticket in memory
    and returns raw PDF bytes. Safe for read-only serverless filesystems.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'TicketHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        textColor=colors.HexColor('#F59E0B'),
        spaceAfter=6
    )
    subtitle_style = ParagraphStyle(
        'TicketSub',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.HexColor('#FFFFFF'),
        spaceAfter=12
    )
    label_style = ParagraphStyle(
        'TicketLabel',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=colors.HexColor('#9CA3AF')
    )
    value_style = ParagraphStyle(
        'TicketVal',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        textColor=colors.HexColor('#FFFFFF')
    )
    fineprint_style = ParagraphStyle(
        'FinePrint',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=8,
        textColor=colors.HexColor('#6B7280'),
        alignment=1
    )

    story = []

    # Prepare QR Code image
    qr_img = generate_qr_code_image(ticket.qr_code_data)
    qr_buffer = BytesIO()
    qr_img.save(qr_buffer, format='PNG')
    qr_buffer.seek(0)
    rl_qr = RLImage(qr_buffer, width=120, height=120)

    # Seat details string
    seat_list = [f"{bs.seat.seat_number} ({bs.tier.upper()})" for bs in booking.booked_seats.filter(status='booked')]
    seats_str = ", ".join(seat_list) if seat_list else "General"

    # Header Box
    header_data = [
        [
            Paragraph("🎬 CINEVERSE CINEMAS", title_style),
            Paragraph(f"<b>E-TICKET:</b> {ticket.ticket_number}", value_style)
        ],
        [
            Paragraph("PREMIUM CINEMATIC EXPERIENCE", label_style),
            Paragraph(f"<b>BOOKING REF:</b> {booking.booking_reference}", value_style)
        ]
    ]
    header_table = Table(header_data, colWidths=[340, 200])
    header_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#111827')),
        ('PADDING', (0, 0), (-1, -1), 12),
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 10))

    show_date_str = booking.show.show_date.strftime('%A, %b %d, %Y') if hasattr(booking.show.show_date, 'strftime') else str(booking.show.show_date)
    start_time_str = booking.show.start_time.strftime('%I:%M %p') if hasattr(booking.show.start_time, 'strftime') else str(booking.show.start_time)

    # Main Ticket Info Body
    body_data = [
        [
            Paragraph("<b>MOVIE</b>", label_style),
            Paragraph(f"<b>{booking.show.movie.title}</b>", subtitle_style),
            rl_qr
        ],
        [
            Paragraph("<b>FORMAT / LANG</b>", label_style),
            Paragraph(f"{booking.show.screen.screen_type} • {booking.show.movie.language} • {booking.show.movie.duration} mins", value_style),
            ""
        ],
        [
            Paragraph("<b>THEATRE</b>", label_style),
            Paragraph(f"<b>{booking.show.screen.theatre.name}</b><br/>{booking.show.screen.theatre.address}, {booking.show.screen.theatre.city}", value_style),
            ""
        ],
        [
            Paragraph("<b>SCREEN & SEATS</b>", label_style),
            Paragraph(f"<b>{booking.show.screen.name}</b><br/>Seats: <font color='#F59E0B'>{seats_str}</font>", value_style),
            ""
        ],
        [
            Paragraph("<b>DATE & TIME</b>", label_style),
            Paragraph(f"{show_date_str} at <b>{start_time_str}</b>", value_style),
            ""
        ],
        [
            Paragraph("<b>CUSTOMER</b>", label_style),
            Paragraph(f"{booking.user.get_full_name() or booking.user.username} ({booking.user.email})", value_style),
            ""
        ],
        [
            Paragraph("<b>TOTAL PAID</b>", label_style),
            Paragraph(f"<font size='14' color='#10B981'><b>₹ {booking.total_amount:.2f}</b></font> (Incl. Taxes & Convenience)", value_style),
            ""
        ]
    ]

    body_table = Table(body_data, colWidths=[120, 260, 160])
    body_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#1F2937')),
        ('SPAN', (2, 0), (2, 6)),  # QR code spans all rows
        ('ALIGN', (2, 0), (2, 6), 'CENTER'),
        ('VALIGN', (2, 0), (2, 6), 'MIDDLE'),
        ('PADDING', (0, 0), (-1, -1), 8),
        ('LINEBELOW', (0, 0), (1, -2), 0.5, colors.HexColor('#374151')),
    ]))
    story.append(body_table)
    story.append(Spacer(1, 14))

    # Terms & Security Notice
    footer_text = (
        "TERMS & CONDITIONS: Please present this digital ticket and QR code at the cinema entry gate. "
        "Outside food and beverages are not allowed inside the auditorium. "
        "Tickets once booked can be cancelled up to 2 hours before showtime subject to refund policy."
    )
    story.append(Paragraph(footer_text, fineprint_style))

    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer.getvalue()


def generate_ticket_pdf(booking, ticket):
    """
    Generates the PDF ticket, optionally saves to local media storage in debug mode,
    and returns the API download endpoint path.
    """
    pdf_bytes = generate_ticket_pdf_bytes(booking, ticket)
    filename = f"ticket_{ticket.ticket_number}.pdf"

    if settings.DEBUG:
        try:
            media_dir = os.path.join(settings.BASE_DIR, 'media', 'tickets')
            os.makedirs(media_dir, exist_ok=True)
            filepath = os.path.join(media_dir, filename)
            with open(filepath, 'wb') as f:
                f.write(pdf_bytes)
        except OSError:
            pass

    return f"/api/tickets/{ticket.ticket_number}/pdf/"
