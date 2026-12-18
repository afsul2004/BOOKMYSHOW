from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from api.views import TicketPDFDownloadView

def root_status(request):
    return JsonResponse({"status": "ok", "service": "CineVerse Theatre Booking API", "api_base": "/api/"})

urlpatterns = [
    path('', root_status, name='root-status'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
    path('media/tickets/ticket_<str:ticket_number>.pdf', TicketPDFDownloadView.as_view(), name='media-ticket-pdf'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
