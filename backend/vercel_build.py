import os
import sys
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "theatre_system.settings")
django.setup()

from django.conf import settings
from django.core.management import call_command


def main():
    db_engine = settings.DATABASES["default"]["ENGINE"]
    print(f"[vercel_build] Database engine: {db_engine}")

    print("[vercel_build] Collecting static files...")
    call_command("collectstatic", interactive=False, verbosity=1)

    if "postgresql" in db_engine or "mysql" in db_engine:
        print("[vercel_build] Running migrations on remote database...")
        call_command("migrate", interactive=False, verbosity=1)

        from api.models import Movie
        if Movie.objects.count() == 0:
            print("[vercel_build] Empty database detected — seeding initial cinema data...")
            call_command("seed_data")
        else:
            print("[vercel_build] Database already contains movies — skipping seed.")
    else:
        print("[vercel_build] No remote DATABASE_URL configured; skipping remote migrate/seed.")


if __name__ == "__main__":
    main()
