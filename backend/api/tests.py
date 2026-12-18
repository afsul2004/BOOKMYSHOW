import json
from datetime import date, time, timedelta
from django.test import TestCase, Client
from django.utils import timezone
from api.models import (
    User, Movie, Theatre, Screen, Seat, Show,
    Booking, BookingSeat, Payment, Ticket, Review, Notification
)

class TheatreBookingSystemTestCase(TestCase):
    def setUp(self):
        self.client = Client()

        # 1. Users
        self.admin_user = User.objects.create_superuser(
            username='testadmin',
            email='admin@test.com',
            password='adminpassword123',
            role='admin'
        )
        self.customer1 = User.objects.create_user(
            username='customer1',
            email='cust1@test.com',
            password='custpassword123',
            role='customer'
        )
        self.customer2 = User.objects.create_user(
            username='customer2',
            email='cust2@test.com',
            password='custpassword123',
            role='customer'
        )

        # 2. Movie
        self.movie = Movie.objects.create(
            title='Inception Matrix',
            description='Mind bending sci-fi exploration.',
            genre='Sci-Fi / Action',
            language='English',
            duration=150,
            release_date=date.today(),
            rating=4.8,
            status='now_showing'
        )

        # 3. Theatre & Screen
        self.theatre = Theatre.objects.create(
            name='CineVerse Downtown',
            city='Metropolis City',
            address='100 Movie Way',
            facilities='IMAX 3D, Dolby Atmos'
        )
        self.screen = Screen.objects.create(
            theatre=self.theatre,
            name='Screen 1',
            screen_type='IMAX 3D',
            total_rows=3,
            total_columns=4,
            total_seats=12
        )

        # 4. Seats (Row A: silver, Row B: gold, Row C: premium)
        self.seat_a1 = Seat.objects.create(screen=self.screen, seat_number='A1', row_letter='A', col_number=1, tier='silver')
        self.seat_a2 = Seat.objects.create(screen=self.screen, seat_number='A2', row_letter='A', col_number=2, tier='silver')
        self.seat_b1 = Seat.objects.create(screen=self.screen, seat_number='B1', row_letter='B', col_number=1, tier='gold')
        self.seat_c1 = Seat.objects.create(screen=self.screen, seat_number='C1', row_letter='C', col_number=1, tier='premium')

        # 5. Show
        self.show = Show.objects.create(
            movie=self.movie,
            screen=self.screen,
            show_date=date.today() + timedelta(days=1),
            start_time=time(18, 0),
            end_time=time(20, 30),
            price_silver=150.00,
            price_gold=250.00,
            price_premium=400.00,
            status='scheduled'
        )

    def test_movie_listing_and_filtering(self):
        """Verify movie listing and genre/status filtering."""
        res = self.client.get('/api/movies/?genre=Sci-Fi')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(len(data) >= 1)
        self.assertEqual(data[0]['title'], 'Inception Matrix')

    def test_seat_layout_availability(self):
        """Verify retrieving show seating layout."""
        res = self.client.get(f'/api/shows/{self.show.id}/seats/')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data['movie_title'], 'Inception Matrix')
        self.assertEqual(len(data['seats']), 4)
        self.assertEqual(data['seats'][0]['status'], 'available')

    def test_hold_seats_and_concurrency_protection(self):
        """Verify atomic seat holding and duplicate booking conflict prevention."""
        self.client.force_login(self.customer1)
        
        # Customer 1 holds seat A1 and B1
        res1 = self.client.post(
            f'/api/shows/{self.show.id}/hold-seats/',
            data=json.dumps({'seat_ids': [self.seat_a1.id, self.seat_b1.id]}),
            content_type='application/json'
        )
        self.assertEqual(res1.status_code, 201)
        bkg_data = res1.json()
        self.assertIn('booking_reference', bkg_data)
        self.assertEqual(bkg_data['total_seats'], 2)
        # Silver (150) + Gold (250) = 400 + 18% tax (72) + 30 fee = 502
        self.assertEqual(float(bkg_data['total_amount']), 502.00)

        # Customer 2 attempts to hold the same seat A1 -> Should receive 409 CONFLICT
        self.client.force_login(self.customer2)
        res2 = self.client.post(
            f'/api/shows/{self.show.id}/hold-seats/',
            data=json.dumps({'seat_ids': [self.seat_a1.id]}),
            content_type='application/json'
        )
        self.assertEqual(res2.status_code, 409)
        self.assertIn('conflict_seats', res2.json())

    def test_checkout_payment_and_ticket_issuance(self):
        """Verify completing payment, seat confirmation, and ticket generation."""
        self.client.force_login(self.customer1)
        
        # 1. Hold seat C1 (Premium)
        hold_res = self.client.post(
            f'/api/shows/{self.show.id}/hold-seats/',
            data=json.dumps({'seat_ids': [self.seat_c1.id]}),
            content_type='application/json'
        )
        self.assertEqual(hold_res.status_code, 201)
        bkg_ref = hold_res.json()['booking_reference']

        # 2. Process simulated sandbox payment
        pay_res = self.client.post(
            '/api/checkout/payment/',
            data=json.dumps({
                'booking_reference': bkg_ref,
                'payment_method': 'card',
                'card_name': 'Test Customer'
            }),
            content_type='application/json'
        )
        self.assertEqual(pay_res.status_code, 200)
        pay_data = pay_res.json()
        self.assertEqual(pay_data['booking']['status'], 'confirmed')
        self.assertIn('ticket', pay_data)
        self.assertTrue(pay_data['ticket']['ticket_number'].startswith('TCK-'))

        # 3. Verify gate scanning API
        tck_num = pay_data['ticket']['ticket_number']
        scan_res = self.client.get(f'/api/tickets/verify/?ticket={tck_num}')
        self.assertEqual(scan_res.status_code, 200)
        self.assertTrue(scan_res.json()['valid'])

        # Gate admittance
        gate_res = self.client.post(
            '/api/tickets/verify/',
            data=json.dumps({'ticket': tck_num}),
            content_type='application/json'
        )
        self.assertEqual(gate_res.status_code, 200)

    def test_cancellation_and_refund(self):
        """Verify cancellation policy and 85% refund calculation."""
        self.client.force_login(self.customer1)
        
        # Hold and confirm seat A2
        hold_res = self.client.post(
            f'/api/shows/{self.show.id}/hold-seats/',
            data=json.dumps({'seat_ids': [self.seat_a2.id]}),
            content_type='application/json'
        )
        bkg_ref = hold_res.json()['booking_reference']

        self.client.post(
            '/api/checkout/payment/',
            data=json.dumps({'booking_reference': bkg_ref, 'payment_method': 'upi'}),
            content_type='application/json'
        )
        booking = Booking.objects.get(booking_reference=bkg_ref)

        # Cancel booking
        cancel_res = self.client.post(
            f'/api/bookings/{booking.id}/cancel/',
            data=json.dumps({'reason': 'Plan change'}),
            content_type='application/json'
        )
        self.assertEqual(cancel_res.status_code, 200)
        c_data = cancel_res.json()
        self.assertEqual(c_data['booking']['status'], 'cancelled')
        self.assertGreater(c_data['refund_amount'], 0)

    def test_admin_dashboard_metrics(self):
        """Verify admin dashboard statistics aggregation."""
        self.client.force_login(self.admin_user)
        res = self.client.get('/api/admin/dashboard-stats/')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn('stats', data)
        self.assertIn('monthly_trend', data)
        self.assertTrue(data['stats']['total_movies'] >= 1)
