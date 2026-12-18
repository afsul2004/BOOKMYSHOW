# CineVerse: Online Theatre Ticket Booking and Management System

A modern, responsive, and full-featured cinema ticketing and theatre management web application built with **React.js**, **Django REST Framework (DRF)**, and **MySQL**.

---

## 1. Project Architecture & Tech Stack

### Frontend
- **Framework**: React.js 18+ (Vite)
- **Styling**: Modern Cinema Dark Theme CSS, custom glassmorphism, responsive grid, dynamic curved cinema screen visualization
- **Icons**: Lucide React
- **Celebration Effects**: Canvas Confetti
- **Routing**: React Router v6

### Backend
- **Framework**: Python 3.14 / Django 5+
- **API**: Django REST Framework (DRF)
- **CORS**: `django-cors-headers`
- **Ticket & QR Generation**: `qrcode`, `Pillow`, `reportlab` (Vector PDF boarding passes)
- **Database Driver**: `PyMySQL` / `mysqlclient` / `mysql-connector-python`

### Database
- **Engine**: MySQL 8.0+ (utf8mb4 encoding)
- **Fallback**: Built-in automated fallback to local SQLite for immediate out-of-the-box development and testing if MySQL server is not locally running.

---

## 2. Directory Structure

```
Ticket booking for theater/
├── database/
│   └── schema.sql                  # Complete MySQL DDL & Seed Data
├── backend/
│   ├── manage.py                   # Django management entry point
│   ├── requirements.txt            # Python dependencies
│   ├── .env.example                # MySQL & Django environment sample
│   ├── theatre_system/             # Django project configuration
│   └── api/                        # REST API, models, seat holding, PDF ticket generator
├── frontend/
│   ├── src/                        # React.js Cinema Web UI on Port 5180
│   └── package.json
└── mobile/                         # React Native / Expo Mobile App Client
    ├── App.js                      # Mobile navigation stack
    ├── app.json                    # Expo configuration
    ├── package.json                # Mobile dependencies
    ├── README.md                   # Mobile run instructions
    └── src/
        ├── config.js               # Mobile API host configuration
        ├── api/client.js           # Mobile REST client
        ├── context/AuthContext.js  # Mobile authentication state
        └── screens/                # Home, MovieDetails, SeatBooking, Checkout, TicketPass, MyBookings
```

---

## 3. Key Modules & Features

### Customer Module
- **User Authentication**: Secure user registration, login, role assignment, and session management.
- **Movie Catalog**: Browse currently running movies and upcoming releases with search and multi-criteria filtering by genre, language, and minimum rating.
- **Showtimes & Theatres**: Select city, theatre location, booking date (Today, Tomorrow, Day After), and showtime.
- **Interactive Seat Layout**:
  - Cinema screen curve visualization (*"All Eyes This Way"*).
  - Multi-tier seat arrangements: **Silver** (Rows A-B), **Gold** (Rows C-F), **Premium Recliner** (Rows G-H).
  - Real-time seat status: **Available**, **Selected**, **Booked** (Locked), and **Held** (Pulsing Amber).
  - Multi-seat selection with automatic price, tax (18%), and convenience fee calculation.
- **Seat Hold & Concurrency Safety**:
  - When proceeding to checkout, selected seats are atomically locked for **10 minutes** using database transactions with row-level locking (`select_for_update`).
  - Prevents two customers from reserving or booking the same seat simultaneously.
  - Expired holds are automatically cleaned up and released back into availability.
- **Sandbox Payment Gateway**:
  - Simulates Credit/Debit Card payments, UPI VPAs, and Net Banking.
  - Backend payment validation without storing raw card numbers.
- **Digital Tickets & QR Verification**:
  - Generates unique booking references (e.g. `BKG-20261126-XXXX`) and ticket numbers (`TCK-XXXX`).
  - Vector PDF ticket generation via ReportLab with cinema gold styling, barcodes, and embedded QR code.
- **Booking Management & Cancellations**:
  - Full booking history with live and past tickets.
  - Cancellation supported up to 2 hours before showtime with automated 85% refund calculation.
- **Customer Reviews**: Submit ratings (1 to 5 stars) and reviews that dynamically update movie averages.

### Admin Module
- **Operations Dashboard**:
  - Total users, movies, theatres, screens, bookings, and revenue metrics.
  - Monthly box office revenue trend chart.
  - Top-grossing movies ranking table.
- **Movie Management**: Add new movies, edit descriptions, upload poster/banner URLs, trailer links, and manage release status.
- **Theatres & Screen Management**: Configure multiplexes and screen formats (IMAX 3D, 4DX, 2D).
- **Showtime Scheduling**: Create shows, schedule dates/times, and set custom ticket pricing per seat tier.
- **Customer Reservations & Refunds**: Real-time monitoring of all bookings, cancellations, and processed refunds.
- **Gate Turnstile Scanner**: Real-time ticket verification tool for cinema gate staff to scan or enter ticket numbers and mark attendees admitted.

---

## 4. Default Demo Accounts

For instant testing and evaluation, the system comes pre-seeded with two accounts:

| Role | Username | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Cinema Admin** | `admin` | `admin123` | Full dashboard access, movie CRUD, shows scheduling, reports, ticket scanner |
| **Customer User** | `customer` | `customer123` | Browse movies, select seats, checkout, cancel bookings, view tickets |

*Note: On the login screen, you can also use the one-click **"⚡ Instant Demo Autofill"** buttons to log in with a single click.*

---

## 5. MySQL Database Setup & Configuration

### Option A: Using MySQL (Recommended for Production)

1. Ensure your MySQL server (MySQL 8.0+ or MariaDB) is running.
2. Log into the MySQL command line client:
   ```bash
   mysql -u root -p
   ```
3. Create the database and import the schema:
   ```sql
   CREATE DATABASE theatre_booking_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE theatre_booking_db;
   SOURCE database/schema.sql;
   ```
4. Configure your MySQL credentials in `backend/.env` (or pass via environment variables):
   ```ini
   DB_ENGINE=mysql
   DB_NAME=theatre_booking_db
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_HOST=127.0.0.1
   DB_PORT=3306
   ```

### Option B: Automatic SQLite Fallback (Zero Setup)
If MySQL is not installed or unreachable on your local development machine, the backend automatically detects this and falls back to SQLite (`theatre_booking.sqlite3`), ensuring the entire application runs with zero configuration barriers.

---

## 6. Installation & Execution Instructions

### Backend (Django REST Framework)

1. Open a terminal in the `backend` directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Apply database migrations:
   ```bash
   python manage.py makemigrations api
   python manage.py migrate
   ```
4. Seed the database with demo movies, theatres, screens, seats, and shows:
   ```bash
   python manage.py seed_data
   ```
5. Start the Django development server:
   ```bash
   python manage.py runserver 8000
   ```
   *The backend REST API will be available at `http://localhost:8000/api/` and the Django Admin at `http://localhost:8000/admin/`.*

---

### Frontend (React.js + Vite)

1. Open a new terminal in the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to:
   ```
   http://localhost:5173/
   ```

---

## 7. Running Automated Tests

Run the backend test suite to verify the end-to-end booking lifecycle, concurrency hold checks, cancellations, and admin analytics:

```bash
cd backend
python manage.py test api
```

Expected output:
```
Creating test database for alias 'default'...
.....
----------------------------------------------------------------------
Ran 5 tests in 0.5s

OK
Destroying test database for alias 'default'...
```

---

## 8. REST API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/auth/register/` | POST | Register a new user |
| `/api/auth/login/` | POST | Authenticate user session |
| `/api/auth/logout/` | POST | Terminate session |
| `/api/auth/me/` | GET / PUT | View / update current user profile |
| `/api/movies/` | GET / POST | List movies with filters / Add movie (Admin) |
| `/api/movies/<id>/` | GET / PUT / DELETE | Movie details / Edit / Delete (Admin) |
| `/api/movies/<id>/reviews/` | POST | Submit customer rating and review |
| `/api/theatres/` | GET / POST | Browse theatres / Add theatre (Admin) |
| `/api/shows/` | GET / POST | List scheduled shows / Schedule show (Admin) |
| `/api/shows/<id>/seats/` | GET | Real-time seat layout, availability, and pricing |
| `/api/shows/<id>/hold-seats/`| POST | Atomically lock selected seats (10-minute hold) |
| `/api/checkout/payment/` | POST | Process sandbox payment and issue PDF pass |
| `/api/bookings/user/` | GET | List authenticated user's booking history |
| `/api/bookings/<id>/cancel/` | POST | Cancel booking with automated refund calculation |
| `/api/tickets/verify/` | GET / POST | Turnstile gate scanner verification & admittance |
| `/api/admin/dashboard-stats/`| GET | Admin box office metrics and revenue trend data |
| `/api/admin/bookings/` | GET | Admin view of all customer reservations |
