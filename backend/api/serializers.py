from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import (
    User, Movie, Theatre, Screen, Seat, Show,
    Booking, BookingSeat, Payment, Ticket, Review, Notification
)

class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'confirm_password', 'first_name', 'last_name', 'phone', 'role']
        read_only_fields = ['id', 'role']

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        validated_data.pop('role', None)
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            role='customer',
            is_staff=False,
            is_superuser=False,
        )
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'phone', 'role', 'avatar', 'created_at']
        read_only_fields = ['id', 'username', 'role', 'created_at']


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'user', 'user_name', 'username', 'movie', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class MovieSerializer(serializers.ModelSerializer):
    reviews = ReviewSerializer(many=True, read_only=True)

    class Meta:
        model = Movie
        fields = [
            'id', 'title', 'description', 'genre', 'language',
            'duration', 'release_date', 'poster_url', 'banner_url',
            'trailer_url', 'rating', 'total_votes', 'status', 'created_at', 'reviews'
        ]


class SeatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Seat
        fields = ['id', 'screen', 'seat_number', 'row_letter', 'col_number', 'tier', 'is_active']


class ScreenSerializer(serializers.ModelSerializer):
    theatre_name = serializers.CharField(source='theatre.name', read_only=True)
    seats = SeatSerializer(many=True, read_only=True)

    class Meta:
        model = Screen
        fields = ['id', 'theatre', 'theatre_name', 'name', 'screen_type', 'total_rows', 'total_columns', 'total_seats', 'seats']


class TheatreSerializer(serializers.ModelSerializer):
    screens = ScreenSerializer(many=True, read_only=True)

    class Meta:
        model = Theatre
        fields = ['id', 'name', 'city', 'address', 'contact_number', 'email', 'facilities', 'is_active', 'screens']


class ShowSerializer(serializers.ModelSerializer):
    movie_title = serializers.CharField(source='movie.title', read_only=True)
    movie_poster = serializers.CharField(source='movie.poster_url', read_only=True)
    movie_duration = serializers.IntegerField(source='movie.duration', read_only=True)
    theatre_name = serializers.CharField(source='screen.theatre.name', read_only=True)
    theatre_city = serializers.CharField(source='screen.theatre.city', read_only=True)
    screen_name = serializers.CharField(source='screen.name', read_only=True)
    screen_type = serializers.CharField(source='screen.screen_type', read_only=True)

    class Meta:
        model = Show
        fields = [
            'id', 'movie', 'movie_title', 'movie_poster', 'movie_duration',
            'screen', 'theatre_name', 'theatre_city', 'screen_name', 'screen_type',
            'show_date', 'start_time', 'end_time',
            'price_silver', 'price_gold', 'price_premium', 'status'
        ]


class BookingSeatSerializer(serializers.ModelSerializer):
    seat_number = serializers.CharField(source='seat.seat_number', read_only=True)
    row_letter = serializers.CharField(source='seat.row_letter', read_only=True)
    col_number = serializers.IntegerField(source='seat.col_number', read_only=True)

    class Meta:
        model = BookingSeat
        fields = ['id', 'seat', 'seat_number', 'row_letter', 'col_number', 'tier', 'price', 'status', 'held_until']


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['id', 'booking', 'transaction_id', 'payment_method', 'amount', 'currency', 'status', 'paid_at']


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ['id', 'booking', 'ticket_number', 'qr_code_data', 'verification_hash', 'is_verified', 'verified_at', 'pdf_file_path', 'created_at']


class BookingSerializer(serializers.ModelSerializer):
    booked_seats = BookingSeatSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)
    ticket = TicketSerializer(read_only=True)
    movie_title = serializers.CharField(source='show.movie.title', read_only=True)
    movie_poster = serializers.CharField(source='show.movie.poster_url', read_only=True)
    theatre_name = serializers.CharField(source='show.screen.theatre.name', read_only=True)
    screen_name = serializers.CharField(source='show.screen.name', read_only=True)
    show_date = serializers.DateField(source='show.show_date', read_only=True)
    start_time = serializers.TimeField(source='show.start_time', read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'booking_reference', 'user', 'user_name', 'user_email',
            'show', 'movie_title', 'movie_poster', 'theatre_name', 'screen_name',
            'show_date', 'start_time', 'total_seats', 'subtotal', 'tax_amount',
            'convenience_fee', 'total_amount', 'status', 'booking_date',
            'cancellation_reason', 'cancelled_at', 'refund_amount',
            'booked_seats', 'payment', 'ticket'
        ]


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'user', 'title', 'message', 'type', 'is_read', 'created_at']
