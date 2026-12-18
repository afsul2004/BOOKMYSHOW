import os
import shutil
import threading
from pathlib import Path
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'theatre_system.settings')

_db_init_lock = threading.Lock()
_db_initialized = False


def _ensure_vercel_database_ready():
    global _db_initialized
    if _db_initialized:
        return

    with _db_init_lock:
        if _db_initialized:
            return

        has_remote_db = bool(
            os.environ.get('DATABASE_URL_POOLED')
            or os.environ.get('POSTGRES_URL')
            or os.environ.get('DATABASE_URL')
        )

        if not has_remote_db and os.environ.get('VERCEL') == '1':
            tmp_db = Path('/tmp/theatre_booking.sqlite3')
            bundled_db = Path(__file__).resolve().parent.parent / 'theatre_booking.sqlite3'
            if not tmp_db.exists():
                if bundled_db.exists():
                    try:
                        shutil.copy2(bundled_db, tmp_db)
                    except Exception as exc:
                        print(f"[wsgi] Could not copy /tmp SQLite fallback: {exc}")
                else:
                    try:
                        from django.core.management import call_command
                        call_command('migrate', interactive=False, verbosity=0)
                        call_command('seed_data')
                    except Exception as exc:
                        print(f"[wsgi] Could not migrate/seed /tmp SQLite fallback: {exc}")
            _db_initialized = True
            return

        if has_remote_db:
            try:
                from django.db import connection
                from django.core.management import call_command

                existing_tables = connection.introspection.table_names()
                if 'api_movie' not in existing_tables:
                    if connection.vendor == 'postgresql':
                        with connection.cursor() as cursor:
                            cursor.execute("SELECT pg_advisory_lock(847291)")
                            try:
                                if 'api_movie' not in connection.introspection.table_names():
                                    call_command('migrate', interactive=False, verbosity=1)
                                    from api.models import Movie
                                    if Movie.objects.count() == 0:
                                        call_command('seed_data')
                            finally:
                                cursor.execute("SELECT pg_advisory_unlock(847291)")
                    else:
                        call_command('migrate', interactive=False, verbosity=1)
                        from api.models import Movie
                        if Movie.objects.count() == 0:
                            call_command('seed_data')
                _db_initialized = True
            except Exception as exc:
                print(f"[wsgi] Remote DB auto-bootstrap note: {exc}")


application = get_wsgi_application()
_ensure_vercel_database_ready()
