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

        # 2. Movies: Keep ONLY the 15 Nov–Dec 2026 current releases + 6 new 2027 upcoming releases
        movies_data = [
            # --- 15 Current Movies (Nov 2026 – Dec 2026, all with trailers) ---
            {
                'title': 'Jumanji: Open World',
                'description': 'The original adventurers are pulled back into an expanded Jumanji universe where shifting biomes and high-stakes puzzles raise the survival game.',
                'genre': 'Adventure / Comedy',
                'language': 'English',
                'duration': 122,
                'release_date': date(2026, 12, 25),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/1/1d/Jumanji_Open_World_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/1/1d/Jumanji_Open_World_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=zhApeaHMvfs',
                'rating': 4.5,
                'total_votes': 1640,
                'status': 'now_showing',
            },
            {
                'title': 'Irandu Vaanam',
                'description': 'Two intertwined destinies cross worlds of myth and reality in a sweeping Tamil romantic fantasy drama.',
                'genre': 'Fantasy / Romance',
                'language': 'Tamil',
                'duration': 159,
                'release_date': date(2026, 12, 25),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/d/d1/Irandu_Vaanam.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/d/d1/Irandu_Vaanam.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=elf-RA_WuOM',
                'rating': 4.6,
                'total_votes': 1210,
                'status': 'now_showing',
            },
            {
                'title': 'King',
                'description': 'A ruthless mentor and his protégée navigate an international web of cartels, betrayal, and relentless high-octane action.',
                'genre': 'Action / Thriller',
                'language': 'Hindi',
                'duration': 197,
                'release_date': date(2026, 12, 24),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/f/fd/King_%28Hindi_film%29.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/f/fd/King_%28Hindi_film%29.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=ICA0FzFn1eE',
                'rating': 4.7,
                'total_votes': 2780,
                'status': 'now_showing',
            },
            {
                'title': 'The Angry Birds Movie 3',
                'description': 'Red, Chuck, and Bomb embark on an unpredictable new island adventure packed with slapstick chaos and feathered rivalries.',
                'genre': 'Animation / Comedy',
                'language': 'English',
                'duration': 98,
                'release_date': date(2026, 12, 23),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/0/08/The_Angry_Birds_Movie_3_teaser_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/0/08/The_Angry_Birds_Movie_3_teaser_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=a9DB_aUMzME',
                'rating': 4.2,
                'total_votes': 940,
                'status': 'now_showing',
            },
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
                'total_votes': 3450,
                'status': 'now_showing',
            },
            {
                'title': 'Dune: Part Three',
                'description': 'Paul Atreides faces the monumental consequences of his galactic empire as new prophecies and desert rebellions threaten Arrakis.',
                'genre': 'Sci-Fi / Adventure',
                'language': 'English',
                'duration': 150,
                'release_date': date(2026, 12, 18),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/7/7b/Dune_Part_Three_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/7/7b/Dune_Part_Three_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=NdvqHc56lE0',
                'rating': 4.7,
                'total_votes': 2190,
                'status': 'now_showing',
            },
            {
                'title': 'Violent Night 2',
                'description': 'Santa Claus picks up his warhammer once again when a holiday heist turns into an explosive winter battle.',
                'genre': 'Action / Comedy',
                'language': 'English',
                'duration': 110,
                'release_date': date(2026, 12, 4),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/a/a2/Violent_Night_2_poster.jpeg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/a/a2/Violent_Night_2_poster.jpeg',
                'trailer_url': 'https://www.youtube.com/watch?v=FmM2giDwLAE',
                'rating': 4.3,
                'total_votes': 1080,
                'status': 'now_showing',
            },
            {
                'title': 'Train',
                'description': 'A gritty psychological thriller unfolding across an overnight railway journey where every passenger hides a dangerous motive.',
                'genre': 'Thriller / Drama',
                'language': 'Tamil',
                'duration': 146,
                'release_date': date(2026, 12, 4),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/a/a7/Train_%282026_film%29.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/a/a7/Train_%282026_film%29.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=RpjvbsqyUUQ',
                'rating': 4.4,
                'total_votes': 1120,
                'status': 'now_showing',
            },
            {
                'title': 'Hexed',
                'description': 'An awkward teenager and his perfectionist mother discover his quirks are actually dormant magic, plunging them into a hidden realm.',
                'genre': 'Animation / Fantasy',
                'language': 'English',
                'duration': 103,
                'release_date': date(2026, 11, 25),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/7/72/Hexed_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/7/72/Hexed_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=KXO21xZdUaM',
                'rating': 4.5,
                'total_votes': 1310,
                'status': 'now_showing',
            },
            {
                'title': 'Focker In-Law',
                'description': 'Greg Focker steps into the role of overprotective father-in-law when his son’s fiancée brings her own eccentric family to the table.',
                'genre': 'Comedy / Drama',
                'language': 'English',
                'duration': 105,
                'release_date': date(2026, 11, 25),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/3/33/Focker_In-Law_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/3/33/Focker_In-Law_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=vyISuWUWcFs',
                'rating': 4.1,
                'total_votes': 870,
                'status': 'now_showing',
            },
            {
                'title': 'The Hunger Games: Sunrise on the Reaping',
                'description': 'Set 24 years before Katniss Everdeen’s story, Haymitch Abernathy enters the deadly 50th Hunger Games Quarter Quell where twice as many tributes fight to survive.',
                'genre': 'Action / Drama',
                'language': 'English',
                'duration': 158,
                'release_date': date(2026, 11, 20),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/d/da/The_Hunger_Games_-_Sunrise_on_the_Reaping_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/d/da/The_Hunger_Games_-_Sunrise_on_the_Reaping_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=fS35YSjopjE',
                'rating': 4.6,
                'total_votes': 1820,
                'status': 'now_showing',
            },
            {
                'title': 'Ramayana',
                'description': 'An epic mythological spectacle chronicling Rama’s righteous quest across kingdoms and oceans to rescue Sita and confront the mighty Ravana.',
                'genre': 'Fantasy / Action',
                'language': 'Hindi',
                'duration': 195,
                'release_date': date(2026, 11, 8),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/4/48/Ramayana_Part_1_%28poster%29.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/4/48/Ramayana_Part_1_%28poster%29.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=1zip1rNaNYs',
                'rating': 4.9,
                'total_votes': 3620,
                'status': 'now_showing',
            },
            {
                'title': 'Mookuthi Amman 2',
                'description': 'The divine guardian returns in a grand supernatural action-comedy spectacle to protect faith and restore balance against dark forces.',
                'genre': 'Fantasy / Action',
                'language': 'Tamil',
                'duration': 144,
                'release_date': date(2026, 11, 6),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/e/ef/Mookuthi_Amman_2_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/e/ef/Mookuthi_Amman_2_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=tbnwnLatH1g',
                'rating': 4.4,
                'total_votes': 1380,
                'status': 'now_showing',
            },
            {
                'title': 'The Cat in the Hat',
                'description': 'The mischievous striped-hat icon turns an ordinary rainy afternoon into a whimsical animated adventure filled with boundless imagination.',
                'genre': 'Animation / Comedy',
                'language': 'English',
                'duration': 107,
                'release_date': date(2026, 11, 6),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/e/e4/The_Cat_in_the_Hat_%282026_film_poster%29.png',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/e/e4/The_Cat_in_the_Hat_%282026_film_poster%29.png',
                'trailer_url': 'https://www.youtube.com/watch?v=Vuv0kqGWjno',
                'rating': 4.2,
                'total_votes': 910,
                'status': 'now_showing',
            },
            {
                'title': 'Godzilla Minus Zero',
                'description': 'In the aftermath of devastation, humanity faces an unprecedented kaiju reckoning as the towering monster returns with terrifying force.',
                'genre': 'Sci-Fi / Action',
                'language': 'Japanese',
                'duration': 135,
                'release_date': date(2026, 11, 3),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/0/09/Godzilla_Minus_Zero_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/0/09/Godzilla_Minus_Zero_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=C_Xfz5IMGDs',
                'rating': 4.7,
                'total_votes': 1950,
                'status': 'now_showing',
            },
            # --- 6 New Upcoming Movies (Jan–Mar 2027, replacing old upcoming entries) ---
            {
                'title': 'The Beekeeper 2',
                'description': 'Adam Clay returns for another relentless covert mission against a powerful global syndicate targeting innocent citizens.',
                'genre': 'Action / Thriller',
                'language': 'English',
                'duration': 117,
                'release_date': date(2027, 1, 15),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Beekeeper_2_poster.jpeg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Beekeeper_2_poster.jpeg',
                'trailer_url': 'https://www.youtube.com/watch?v=5HK3wimDxBI',
                'rating': 0.0,
                'total_votes': 0,
                'status': 'upcoming',
            },
            {
                'title': 'Children of Blood and Bone',
                'description': 'In the land of Orïsha, young Zélie fights to restore ancestral magic and defy a ruthless monarchy alongside runaway princess Amari.',
                'genre': 'Fantasy / Adventure',
                'language': 'English',
                'duration': 146,
                'release_date': date(2027, 1, 15),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/8/8a/Children_of_Blood_and_Bone_%28film%29_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/8/8a/Children_of_Blood_and_Bone_%28film%29_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=HnWvg90lQt8',
                'rating': 0.0,
                'total_votes': 0,
                'status': 'upcoming',
            },
            {
                'title': 'Ice Age: Boiling Point',
                'description': 'Manny, Sid, Diego, and the herd venture into volcanic uncharted territories in a prehistoric family adventure.',
                'genre': 'Animation / Adventure',
                'language': 'English',
                'duration': 102,
                'release_date': date(2027, 2, 5),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/7/7c/Ice_Age_Boiling_Point_film_poster.png',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/7/7c/Ice_Age_Boiling_Point_film_poster.png',
                'trailer_url': 'https://www.youtube.com/watch?v=e67Qtn_3hkc',
                'rating': 0.0,
                'total_votes': 0,
                'status': 'upcoming',
            },
            {
                'title': "Narnia: The Magician's Nephew",
                'description': 'Two young friends unlock a series of magical portals between worlds and witness the awe-inspiring birth of Narnia.',
                'genre': 'Fantasy / Adventure',
                'language': 'English',
                'duration': 140,
                'release_date': date(2027, 2, 12),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/2/25/Narnia_The_Magician%27s_Nephew_film.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/2/25/Narnia_The_Magician%27s_Nephew_film.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=rUDxKRL2MPU',
                'rating': 0.0,
                'total_votes': 0,
                'status': 'upcoming',
            },
            {
                'title': 'The Thomas Crown Affair',
                'description': 'A charismatic billionaire orchestrates an audacious art heist, sparking a high-stakes cat-and-mouse game with an insurance investigator.',
                'genre': 'Action / Thriller',
                'language': 'English',
                'duration': 131,
                'release_date': date(2027, 3, 5),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/1/16/The_Thomas_Crown_Affair_2027_poster.jpg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/1/16/The_Thomas_Crown_Affair_2027_poster.jpg',
                'trailer_url': 'https://www.youtube.com/watch?v=A643rogutGM',
                'rating': 0.0,
                'total_votes': 0,
                'status': 'upcoming',
            },
            {
                'title': 'Sonic the Hedgehog 4',
                'description': 'Sonic, Tails, and Knuckles race against time as a formidable new robotic threat emerges across new dimensions.',
                'genre': 'Animation / Action',
                'language': 'English',
                'duration': 112,
                'release_date': date(2027, 3, 19),
                'poster_url': 'https://upload.wikimedia.org/wikipedia/en/6/6d/Sonic_the_Hedehog_4_film_poster.jpeg',
                'banner_url': 'https://upload.wikimedia.org/wikipedia/en/6/6d/Sonic_the_Hedehog_4_film_poster.jpeg',
                'trailer_url': 'https://www.youtube.com/watch?v=lbnbHkpQRPw',
                'rating': 0.0,
                'total_votes': 0,
                'status': 'upcoming',
            },
        ]

        curated_titles = [m['title'] for m in movies_data]
        Movie.objects.exclude(title__in=curated_titles).delete()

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
                    movie_obj = now_showing_list[(s_idx * len(time_slots) + t_idx + day_offset) % len(now_showing_list)]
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
            movie=movie_objs['Avengers: Doomsday'],
            defaults={'rating': 5, 'comment': 'Massive multiversal scale, breathtaking IMAX visuals, and an unforgettable climax.'}
        )
        Review.objects.get_or_create(
            user=customer_user,
            movie=movie_objs['Ramayana'],
            defaults={'rating': 5, 'comment': 'An extraordinary cinematic epic with soul-stirring music and grand visuals.'}
        )

        # 8. Notifications
        Notification.objects.get_or_create(
            user=customer_user,
            title='Welcome to CineVerse!',
            defaults={'message': 'Explore trending blockbusters, select your favorite luxury seats, and book tickets instantly.', 'type': 'system'}
        )

        self.stdout.write(self.style.SUCCESS("Database seeding completed successfully!"))
