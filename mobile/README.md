# CineVerse Mobile: Cross-Platform Cinema Ticket Booking App

A React Native & Expo mobile client for the **CineVerse Online Theatre Ticket Booking and Management System**, connected to the Django REST Framework backend and MySQL database.

---

## 1. Features
- **Mobile Catalog**: Browse trending movies, upcoming blockbusters, ratings, and trailers.
- **Showtime Selection**: Filter by date (Today, Tomorrow), theatre location, and screen formats (IMAX 3D, 4DX, 2D).
- **Interactive Mobile Seat Selection**:
  - Touch-optimized curved cinema screen layout.
  - Tiered seating: **Silver**, **Gold**, and **Premium Recliner**.
  - Multi-seat selection with automatic price calculation.
  - Real-time 10-minute hold reservation.
- **Mobile Checkout**: 10-minute countdown timer, UPI (Google Pay, PhonePe, Paytm VPA) & Card sandbox simulation.
- **Digital Gate Boarding Pass**: Mobile pass with QR code for gate turnstile scanning.
- **Ticket Management & Cancellation**: View passes, cancel bookings with automated 85% refund calculation.
- **1-Tap Demo Logins**: Fast switching between Customer and Admin accounts.

---

## 2. Directory Structure

```
mobile/
├── package.json            # Expo & React Native dependencies
├── app.json                # Expo configuration & dark theme styling
├── App.js                  # Mobile app root & screen navigation
├── README.md               # Mobile documentation
└── src/
    ├── config.js           # API host config (Android emulator, iOS, LAN IP)
    ├── api/
    │   └── client.js       # Centralized REST API client
    ├── context/
    │   └── AuthContext.js  # Mobile authentication session state
    └── screens/
        ├── HomeScreen.js           # Hero banner, now showing, upcoming
        ├── MovieDetailsScreen.js   # Synopsis, date & theatre showtimes
        ├── SeatBookingScreen.js    # Curved screen & touch seat grid
        ├── CheckoutScreen.js       # Hold timer & UPI sandbox payment
        ├── TicketPassScreen.js     # Gate pass with QR code
        ├── MyBookingsScreen.js     # Ticket history & cancellation
        └── LoginScreen.js          # Dark theme auth with 1-tap demo
```

---

## 3. Running the Mobile App

### Prerequisites
- Node.js (v18+)
- Install Expo CLI globally (optional):
  ```bash
  npm install -g expo-cli
  ```

### Step 1: Install Dependencies
```bash
cd "c:\Ticket booking for theater\mobile"
npm install
```

### Step 2: Configure API Host IP
In `src/config.js`, set your backend host:
- For **Android Emulator**: `http://10.0.2.2:8000/api`
- For **iOS Simulator / Web**: `http://localhost:8000/api`
- For **Physical Android/iPhone** using Expo Go on local Wi-Fi: Replace `localhost` with your computer's local network IP (e.g. `http://172.20.10.4:8000/api`).

### Step 3: Start the App
```bash
npm start
```
- Press `w` to open in the browser.
- Press `a` to run on an open Android emulator.
- Scan the displayed QR code with the **Expo Go** app on your physical iPhone or Android device!
