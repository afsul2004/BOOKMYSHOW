from django.urls import path
from .views import (
    RegisterView, LoginView, LogoutView, CurrentUserView,
    MovieListCreateView, MovieDetailView, MovieReviewCreateView,
    TheatreListCreateView, TheatreDetailView,
    ScreenListCreateView,
    ShowListCreateView, ShowDetailView,
    ShowSeatsView, HoldSeatsView,
    ProcessPaymentView, CancelBookingView, UserBookingsView,
    VerifyTicketView, TicketPDFDownloadView, HealthCheckView,
    NotificationListView, AdminDashboardStatsView, AdminAllBookingsView
)

urlpatterns = [
    # Health
    path('health/', HealthCheckView.as_view(), name='api-health'),

    # Auth Endpoints
    path('auth/register/', RegisterView.as_view(), name='api-register'),
    path('auth/login/', LoginView.as_view(), name='api-login'),
    path('auth/logout/', LogoutView.as_view(), name='api-logout'),
    path('auth/me/', CurrentUserView.as_view(), name='api-current-user'),

    # Movies
    path('movies/', MovieListCreateView.as_view(), name='api-movie-list-create'),
    path('movies/<int:pk>/', MovieDetailView.as_view(), name='api-movie-detail'),
    path('movies/<int:movie_id>/reviews/', MovieReviewCreateView.as_view(), name='api-movie-review'),

    # Theatres & Screens
    path('theatres/', TheatreListCreateView.as_view(), name='api-theatre-list-create'),
    path('theatres/<int:pk>/', TheatreDetailView.as_view(), name='api-theatre-detail'),
    path('screens/', ScreenListCreateView.as_view(), name='api-screen-list-create'),

    # Shows
    path('shows/', ShowListCreateView.as_view(), name='api-show-list-create'),
    path('shows/<int:pk>/', ShowDetailView.as_view(), name='api-show-detail'),

    # Interactive Seat Selection & Holding
    path('shows/<int:show_id>/seats/', ShowSeatsView.as_view(), name='api-show-seats'),
    path('shows/<int:show_id>/hold-seats/', HoldSeatsView.as_view(), name='api-hold-seats'),

    # Checkout, Payment & Bookings
    path('checkout/payment/', ProcessPaymentView.as_view(), name='api-process-payment'),
    path('bookings/user/', UserBookingsView.as_view(), name='api-user-bookings'),
    path('bookings/<int:booking_id>/cancel/', CancelBookingView.as_view(), name='api-cancel-booking'),

    # Digital Ticket Verification & PDF Download
    path('tickets/verify/', VerifyTicketView.as_view(), name='api-verify-ticket'),
    path('tickets/<str:ticket_number>/pdf/', TicketPDFDownloadView.as_view(), name='api-ticket-pdf'),

    # Notifications
    path('notifications/', NotificationListView.as_view(), name='api-notifications'),

    # Admin Module APIs
    path('admin/dashboard-stats/', AdminDashboardStatsView.as_view(), name='api-admin-stats'),
    path('admin/bookings/', AdminAllBookingsView.as_view(), name='api-admin-bookings'),
]
