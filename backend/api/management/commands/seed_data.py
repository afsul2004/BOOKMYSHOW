from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import date, time, timedelta
from api.models import (
    User, Movie, Theatre, Screen, Seat, Show,
    Booking, BookingSeat, Payment, Ticket, Review, Notification
)

class Command(BaseCommand):
    help = "Seed database with initial movies, theatres, screens, seats, and shows."

    def handle(self, *args, **kwargs):
        self.stdout.write("Seeding theatre database...")

        # 1. Admin & Customer Users
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@cineverse.com',
                'first_name': 'Cinema',
                'last_name': 'Administrator',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("Created admin user: admin / admin123"))

        customer_user, created = User.objects.get_or_create(
            username='customer',
            defaults={
                'email': 'customer@example.com',
                'first_name': 'Alex',
                'last_name': 'Mercer',
                'phone': '+1-555-019-283',
                'role': 'customer',
            }
        )
        if created:
            customer_user.set_password('customer123')
            customer_user.save()
            self.stdout.write(self.style.SUCCESS("Created customer user: customer / customer123"))

        # 2. Movies (including Nov–Dec 2026 blockbusters with verified trailers)
        movies_data = [
            {
                'title': 'Avengers: Doomsday',
                'description': 'Earth’s Mightiest Heroes and allies across colliding realities unite to confront Victor von Doom in a multiverse-shattering showdown.',
                'genre': 'Action / Sci-Fi',
                'language': 'English',
                'duration': 150,
                'release_date': date(2026, 12, 18),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/e/ee/Avengers_Doomsday_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/e/ee/Avengers_Doomsday_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=irVNGjRFZGk',
                'rating': 4.8,
                'total_votes': 2450,
                'status': 'now_showing',
            },
            {
                'title': 'Dune: Part Three',
                'description': 'Paul Atreides faces the monumental consequences of his galactic empire as new prophecies and desert rebellions threaten Arrakis.',
                'genre': 'Sci-Fi / Adventure',
                'language': 'English',
                'duration': 162,
                'release_date': date(2026, 12, 18),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/7/7b/Dune_Part_Three_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/7/7b/Dune_Part_Three_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=NdvqHc56lE0',
                'rating': 4.7,
                'total_votes': 1890,
                'status': 'now_showing',
            },
            {
                'title': 'The Hunger Games: Sunrise on the Reaping',
                'description': 'Set 24 years before Katniss Everdeen’s story, Haymitch Abernathy enters the deadly 50th Hunger Games Quarter Quell where twice as many tributes fight to survive.',
                'genre': 'Action / Drama',
                'language': 'English',
                'duration': 145,
                'release_date': date(2026, 11, 20),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/d/da/The_Hunger_Games_-_Sunrise_on_the_Reaping_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/d/da/The_Hunger_Games_-_Sunrise_on_the_Reaping_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=fS35YSjopjE',
                'rating': 4.5,
                'total_votes': 1420,
                'status': 'now_showing',
            },
            {
                'title': 'Ramayana',
                'description': 'An epic mythological spectacle chronicling Rama’s righteous quest across kingdoms and oceans to rescue Sita and confront the mighty Ravana.',
                'genre': 'Fantasy / Action',
                'language': 'Hindi',
                'duration': 175,
                'release_date': date(2026, 11, 8),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/4/48/Ramayana_Part_1_%28poster%29.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/4/48/Ramayana_Part_1_%28poster%29.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=1zip1rNaNYs',
                'rating': 4.9,
                'total_votes': 3120,
                'status': 'now_showing',
            },
            {
                'title': 'Mookuthi Amman 2',
                'description': 'The divine guardian returns in a grand supernatural action-comedy spectacle to protect faith and restore balance against dark forces.',
                'genre': 'Fantasy / Action',
                'language': 'Tamil',
                'duration': 142,
                'release_date': date(2026, 11, 14),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/e/ef/Mookuthi_Amman_2_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/e/ef/Mookuthi_Amman_2_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=tbnwnLatH1g',
                'rating': 4.4,
                'total_votes': 1180,
                'status': 'now_showing',
            },
            {
                'title': 'Good Bad Ugly',
                'description': 'A former gangster returns to a dangerous underworld when family trouble forces him to confront old rivals and unfinished business.',
                'genre': 'Action / Crime',
                'language': 'Tamil',
                'duration': 139,
                'release_date': date.today() - timedelta(days=5),
                'poster_url': 'https://image.tmdb.org/t/p/w500/8DbYYluzdiGDAZzsaP7DWGbwfLd.jpg',
                'banner_url': 'https://image.tmdb.org/t/p/original/8DbYYluzdiGDAZzsaP7DWGbwfLd.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=bJbZAXbF3Xo',
                'rating': 4.6,
                'total_votes': 980,
                'status': 'now_showing',
            },
            {
                'title': 'Vidaamuyarchi',
                'description': 'A husband crosses unfamiliar terrain to find his missing wife and discovers secrets that test his courage and trust.',
                'genre': 'Action / Thriller',
                'language': 'Tamil',
                'duration': 150,
                'release_date': date.today() - timedelta(days=2),
                'poster_url': 'https://image.tmdb.org/t/p/w500/yx7AYFLoupzBfdfEAlDFuOiei2A.jpg',
                'banner_url': 'https://image.tmdb.org/t/p/original/yx7AYFLoupzBfdfEAlDFuOiei2A.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=hsoGpoDxyKg',
                'rating': 4.4,
                'total_votes': 760,
                'status': 'now_showing',
            },
            {
                'title': 'Dragon',
                'description': 'A young man pursues success through risky shortcuts, only to learn that redemption requires honest choices.',
                'genre': 'Comedy / Drama',
                'language': 'Tamil',
                'duration': 157,
                'release_date': date.today() - timedelta(days=12),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/0/0f/Dragon_2025_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/0/0f/Dragon_2025_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=qIBZlbJ7NUE',
                'rating': 4.7,
                'total_votes': 1320,
                'status': 'now_showing',
            },
            {
                'title': 'Retro',
                'description': 'A reformed gangster tries to leave his past behind, but old loyalties pull him into one final dangerous journey.',
                'genre': 'Action / Romance',
                'language': 'Tamil',
                'duration': 168,
                'release_date': date.today() - timedelta(days=8),
                'poster_url': 'https://image.tmdb.org/t/p/w500/505IHyFUTxvim6LZmn9TMkOjkqr.jpg',
                'banner_url': 'https://image.tmdb.org/t/p/original/505IHyFUTxvim6LZmn9TMkOjkqr.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=ZnH_2I0WoFQ',
                'rating': 4.5,
                'total_votes': 820,
                'status': 'now_showing',
            },
            {
                'title': 'Kuberaa',
                'description': 'An ordinary beggar becomes caught in a high-stakes financial conspiracy and must decide what to do with unexpected power.',
                'genre': 'Crime / Drama',
                'language': 'Tamil',
                'duration': 181,
                'release_date': date.today() + timedelta(days=10),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/a/a1/Kuberaa_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/a/a1/Kuberaa_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=Eyl4sQFkQiM',
                'rating': 0.0,
                'total_votes': 0,
                'status': 'upcoming',
            },
            {
                'title': 'Bison',
                'description': 'A young athlete fights social barriers and personal setbacks as he trains to compete at the highest level.',
                'genre': 'Sports / Drama',
                'language': 'Tamil',
                'duration': 150,
                'release_date': date.today() + timedelta(days=22),
                'poster_url': 'https://image.tmdb.org/t/p/w500/5IPFJ2XFbYjdIw4912ZufCMolX.jpg',
                'banner_url': 'https://image.tmdb.org/t/p/original/5IPFJ2XFbYjdIw4912ZufCMolX.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=GPwRRVdzkdc',
                'rating': 0.0,
                'total_votes': 0,
                'status': 'upcoming',
            }
        ]

        movie_objs = {}
        for m_data in movies_data:
            movie, _ = Movie.objects.update_or_create(title=m_data['title'], defaults=m_data)
            movie_objs[m_data['title']] = movie

        # 3. Theatres
        theatres_data = [
            {
                'name': 'AF Cinemas Grand Multiplex',
                'city': 'Metropolis City',
                'address': '452 Cinema Blvd, Downtown Mall, Level 4',
                'contact_number': '+1-800-555-0199',
                'email': 'grand@cineverse.com',
                'facilities': 'IMAX Laser 3D, Dolby Atmos 7.1, Luxe Recliners, Gourmet Bistro, Valet Parking',
            },
            {
                'name': 'Starlight Royal Cinemas',
                'city': 'Metropolis City',
                'address': '78 Boulevard of the Stars, Uptown Galleria',
                'contact_number': '+1-800-555-0188',
                'email': 'royal@starlight.com',
                'facilities': '4DX Motion, Dolby 5.1, Premium Pushback, Arcade, Snack Bar',
            },
            {
                'name': 'Pinnacle PVR Luxe CineDome',
                'city': 'Silver Coast',
                'address': '12 Oceanview Drive, Pinnacle Harbor',
                'contact_number': '+1-800-555-0177',
                'email': 'pinnacle@pvrluxe.com',
                'facilities': 'ScreenX 270°, Dolby Atmos, Private VIP Lounges, In-Seat Dining',
            }
        ]

        theatre_objs = []
        for t_data in theatres_data:
            theatre, _ = Theatre.objects.update_or_create(name=t_data['name'], defaults=t_data)
            theatre_objs.append(theatre)

        # 4. Screens & Seats
        screen_configs = [
            {'theatre': theatre_objs[0], 'name': 'Screen 1 (IMAX Laser)', 'screen_type': 'IMAX 3D', 'rows': 8, 'cols': 12},
            {'theatre': theatre_objs[0], 'name': 'Screen 2 (Dolby Atmos Prime)', 'screen_type': '2D', 'rows': 8, 'cols': 12},
            {'theatre': theatre_objs[1], 'name': 'Audi 1 (4DX Experience)', 'screen_type': '4DX', 'rows': 6, 'cols': 10},
            {'theatre': theatre_objs[2], 'name': 'Audi Luxe VIP', 'screen_type': 'ScreenX', 'rows': 6, 'cols': 10},
        ]

        screen_objs = []
        for sc in screen_configs:
            screen, _ = Screen.objects.update_or_create(
                theatre=sc['theatre'],
                name=sc['name'],
                defaults={
                    'screen_type': sc['screen_type'],
                    'total_rows': sc['rows'],
                    'total_columns': sc['cols'],
                    'total_seats': sc['rows'] * sc['cols']
                }
            )
            screen_objs.append(screen)

            # Generate seats if empty
            if screen.seats.count() == 0:
                rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'][:sc['rows']]
                seats_to_create = []
                for r_idx, row in enumerate(rows):
                    tier = 'silver' if r_idx < 2 else ('gold' if r_idx < sc['rows'] - 2 else 'premium')
                    for c in range(1, sc['cols'] + 1):
                        seats_to_create.append(Seat(
                            screen=screen,
                            seat_number=f"{row}{c}",
                            row_letter=row,
                            col_number=c,
                            tier=tier
                        ))
                Seat.objects.bulk_create(seats_to_create)

        # 5. Shows (schedule across next 7 days for all now-showing movies)
        today = date.today()
        now_showing_list = [m for m in movie_objs.values() if m.status == 'now_showing']
        time_slots = [
            (time(10, 30), time(13, 0), 180, 280, 450),
            (time(14, 15), time(16, 45), 200, 300, 480),
            (time(18, 0), time(20, 30), 220, 340, 520),
            (time(21, 30), time(23, 55), 240, 360, 550),
        ]

        created_shows = []
        for day_offset in range(7):
            show_day = today + timedelta(days=day_offset)
            for s_idx, screen in enumerate(screen_objs):
                for t_idx, (st, et, p_s, p_g, p_p) in enumerate(time_slots):
                    movie_obj = now_showing_list[(s_idx + t_idx + day_offset) % len(now_showing_list)]
                    show, _ = Show.objects.update_or_create(
                        screen=screen,
                        show_date=show_day,
                        start_time=st,
                        defaults={
                            'movie': movie_obj,
                            'end_time': et,
                            'price_silver': p_s,
                            'price_gold': p_g,
                            'price_premium': p_p,
                            'status': 'scheduled'
                        }
                    )
                    created_shows.append(show)

        # 6. Sample confirmed booking with seats for customer
        first_show = created_shows[0]
        sample_seats = Seat.objects.filter(screen=first_show.screen, seat_number__in=['E5', 'E6'])
        if sample_seats.exists():
            bkg_ref = "BKG-20261126-SAMPLE1"
            booking, b_created = Booking.objects.get_or_create(
                booking_reference=bkg_ref,
                defaults={
                    'user': customer_user,
                    'show': first_show,
                    'total_seats': 2,
                    'subtotal': 600.00,
                    'tax_amount': 108.00,
                    'convenience_fee': 30.00,
                    'total_amount': 738.00,
                    'status': 'confirmed'
                }
            )
            if b_created:
                for s in sample_seats:
                    BookingSeat.objects.create(
                        booking=booking,
                        seat=s,
                        show=first_show,
                        tier=s.tier,
                        price=300.00,
                        status='booked'
                    )
                Payment.objects.create(
                    booking=booking,
                    transaction_id='TXN-INIT-20261126-001',
                    payment_method='card',
                    amount=738.00,
                    status='successful',
                    paid_at=timezone.now()
                )
                Ticket.objects.create(
                    booking=booking,
                    ticket_number='TCK-SAMPLE-8899',
                    qr_code_data='https://cineverse.cinema/verify?ticket=TCK-SAMPLE-8899&hash=abcdef1234567890',
                    verification_hash='abcdef1234567890',
                    pdf_file_path='/api/tickets/TCK-SAMPLE-8899/pdf/'
                )

        # 7. Reviews
        Review.objects.get_or_create(
            user=customer_user,
            movie=movie_objs['Good Bad Ugly'],
            defaults={'rating': 5, 'comment': 'Great Tamil action, strong performances, and an excellent theatre experience.'}
        )
        Review.objects.get_or_create(
            user=customer_user,
            movie=movie_objs['Dragon'],
            defaults={'rating': 5, 'comment': 'A fun film with good comedy and a strong message.'}
        )

        # 8. Notifications
        Notification.objects.get_or_create(
            user=customer_user,
            title='Welcome to CineVerse!',
            defaults={'message': 'Explore trending blockbusters, select your favorite luxury seats, and book tickets instantly.', 'type': 'system'}
        )

        self.stdout.write(self.style.SUCCESS("Database seeding completed successfully!"))
