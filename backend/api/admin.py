from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import (
    User, Movie, Theatre, Screen, Seat, Show,
    Booking, BookingSeat, Payment, Ticket, Review, Notification
)

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'role', 'is_staff', 'is_active')
    list_filter = ('role', 'is_staff', 'is_superuser', 'is_active')
    fieldsets = UserAdmin.fieldsets + (
        ('Theatre Roles & Profile', {'fields': ('role', 'phone', 'avatar')}),
    )

@admin.register(Movie)
class MovieAdmin(admin.ModelAdmin):
    list_display = ('title', 'genre', 'language', 'duration', 'rating', 'status', 'release_date')
    list_filter = ('status', 'language', 'genre')
    search_fields = ('title', 'description')

@admin.register(Theatre)
class TheatreAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'contact_number', 'is_active')
    list_filter = ('city', 'is_active')
    search_fields = ('name', 'address', 'city')

class SeatInline(admin.TabularInline):
    model = Seat
    extra = 0

@admin.register(Screen)
class ScreenAdmin(admin.ModelAdmin):
    list_display = ('name', 'theatre', 'screen_type', 'total_rows', 'total_columns', 'total_seats')
    list_filter = ('screen_type', 'theatre')
    inlines = [SeatInline]

@admin.register(Seat)
class SeatAdmin(admin.ModelAdmin):
    list_display = ('seat_number', 'screen', 'tier', 'row_letter', 'col_number', 'is_active')
    list_filter = ('tier', 'screen__theatre', 'is_active')

@admin.register(Show)
class ShowAdmin(admin.ModelAdmin):
    list_display = ('movie', 'screen', 'show_date', 'start_time', 'price_silver', 'price_gold', 'price_premium', 'status')
    list_filter = ('status', 'show_date', 'screen__theatre')

class BookingSeatInline(admin.TabularInline):
    model = BookingSeat
    extra = 0

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('booking_reference', 'user', 'show', 'total_seats', 'total_amount', 'status', 'booking_date')
    list_filter = ('status', 'booking_date')
    search_fields = ('booking_reference', 'user__username', 'user__email')
    inlines = [BookingSeatInline]

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('transaction_id', 'booking', 'payment_method', 'amount', 'status', 'paid_at')
    list_filter = ('status', 'payment_method')

@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ('ticket_number', 'booking', 'is_verified', 'verified_at', 'created_at')
    list_filter = ('is_verified',)

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('user', 'movie', 'rating', 'created_at')
    list_filter = ('rating',)

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'type', 'is_read', 'created_at')
    list_filter = ('type', 'is_read')
