import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta

class User(AbstractUser):
    ROLE_CHOICES = (
        ('customer', 'Customer'),
        ('admin', 'Admin'),
    )
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    avatar = models.CharField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def is_cinema_admin(self):
        return self.role == 'admin' or self.is_staff or self.is_superuser

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class Movie(models.Model):
    STATUS_CHOICES = (
        ('now_showing', 'Now Showing'),
        ('upcoming', 'Upcoming'),
        ('archived', 'Archived'),
    )
    title = models.CharField(max_length=255)
    description = models.TextField()
    genre = models.CharField(max_length=100)
    language = models.CharField(max_length=50)
    duration = models.PositiveIntegerField(help_text="Duration in minutes")
    release_date = models.DateField()
    poster_url = models.CharField(max_length=1000, blank=True, null=True)
    banner_url = models.CharField(max_length=1000, blank=True, null=True)
    trailer_url = models.CharField(max_length=1000, blank=True, null=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=0.0)
    total_votes = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='now_showing')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-release_date']

    def __str__(self):
        return self.title


class Theatre(models.Model):
    name = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    address = models.CharField(max_length=500)
    contact_number = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    facilities = models.CharField(
        max_length=500,
        default="Dolby Atmos, 4K Projection, Recliner Seats, Cafeteria, Free Parking"
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.city}"


class Screen(models.Model):
    theatre = models.ForeignKey(Theatre, on_delete=models.CASCADE, related_name='screens')
    name = models.CharField(max_length=100)
    screen_type = models.CharField(max_length=50, default='2D')
    total_rows = models.PositiveIntegerField(default=8)
    total_columns = models.PositiveIntegerField(default=12)
    total_seats = models.PositiveIntegerField(default=96)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.theatre.name} - {self.name} ({self.screen_type})"


class Seat(models.Model):
    TIER_CHOICES = (
        ('silver', 'Silver'),
        ('gold', 'Gold'),
        ('premium', 'Premium'),
    )
    screen = models.ForeignKey(Screen, on_delete=models.CASCADE, related_name='seats')
    seat_number = models.CharField(max_length=10)
    row_letter = models.CharField(max_length=5)
    col_number = models.PositiveIntegerField()
    tier = models.CharField(max_length=20, choices=TIER_CHOICES, default='silver')
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ('screen', 'seat_number')
        ordering = ['row_letter', 'col_number']

    def __str__(self):
        return f"{self.screen.name} - {self.seat_number} ({self.tier})"


class Show(models.Model):
    STATUS_CHOICES = (
        ('scheduled', 'Scheduled'),
        ('ongoing', 'Ongoing'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, related_name='shows')
    screen = models.ForeignKey(Screen, on_delete=models.CASCADE, related_name='shows')
    show_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    price_silver = models.DecimalField(max_digits=8, decimal_places=2, default=150.00)
    price_gold = models.DecimalField(max_digits=8, decimal_places=2, default=250.00)
    price_premium = models.DecimalField(max_digits=8, decimal_places=2, default=400.00)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['show_date', 'start_time']

    def __str__(self):
        return f"{self.movie.title} | {self.screen.theatre.name} - {self.screen.name} | {self.show_date} {self.start_time}"


class Booking(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('refunded', 'Refunded'),
        ('expired', 'Expired'),
    )
    booking_reference = models.CharField(max_length=40, unique=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name='bookings')
    total_seats = models.PositiveIntegerField(default=1)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    convenience_fee = models.DecimalField(max_digits=10, decimal_places=2, default=30.00)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    booking_date = models.DateTimeField(auto_now_add=True)
    cancellation_reason = models.CharField(max_length=255, blank=True, null=True)
    cancelled_at = models.DateTimeField(blank=True, null=True)
    refund_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    class Meta:
        ordering = ['-booking_date']

    def __str__(self):
        return f"{self.booking_reference} - {self.user.username} ({self.status})"


class BookingSeat(models.Model):
    STATUS_CHOICES = (
        ('held', 'Held'),
        ('booked', 'Booked'),
        ('released', 'Released'),
        ('cancelled', 'Cancelled'),
    )
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='booked_seats')
    seat = models.ForeignKey(Seat, on_delete=models.CASCADE, related_name='booking_history')
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name='seat_reservations')
    tier = models.CharField(max_length=20, choices=Seat.TIER_CHOICES)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='held')
    held_until = models.DateTimeField(blank=True, null=True)

    def is_hold_expired(self):
        if self.status == 'held' and self.held_until:
            return timezone.now() > self.held_until
        return False

    def __str__(self):
        return f"{self.show} - {self.seat.seat_number} [{self.status}]"


class Payment(models.Model):
    PAYMENT_METHOD_CHOICES = (
        ('card', 'Credit / Debit Card'),
        ('upi', 'UPI Payment'),
        ('netbanking', 'Net Banking'),
        ('wallet', 'Digital Wallet'),
    )
    STATUS_CHOICES = (
        ('initiated', 'Initiated'),
        ('successful', 'Successful'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    )
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name='payment')
    transaction_id = models.CharField(max_length=100, unique=True)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, default='card')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=10, default='INR')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='initiated')
    gateway_response = models.JSONField(blank=True, null=True)
    paid_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.transaction_id} - {self.booking.booking_reference} ({self.status})"


class Ticket(models.Model):
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name='ticket')
    ticket_number = models.CharField(max_length=60, unique=True)
    qr_code_data = models.TextField()
    verification_hash = models.CharField(max_length=64)
    is_verified = models.BooleanField(default=False)
    verified_at = models.DateTimeField(blank=True, null=True)
    pdf_file_path = models.CharField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Ticket {self.ticket_number} (Ref: {self.booking.booking_reference})"


class Review(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(help_text="Rating between 1 and 5")
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'movie')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} on {self.movie.title}: {self.rating}★"


class Notification(models.Model):
    TYPE_CHOICES = (
        ('booking_confirmed', 'Booking Confirmed'),
        ('cancellation', 'Cancellation'),
        ('reminder', 'Reminder'),
        ('refund', 'Refund Processed'),
        ('system', 'System Alert'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=255)
    message = models.TextField()
    type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='system')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username}: {self.title}"
