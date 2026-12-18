import pymysql

passwords_to_try = ['root', '', 'password', 'admin', 'root123']
connected = False

for pwd in passwords_to_try:
    try:
        conn = pymysql.connect(
            host='127.0.0.1',
            port=3306,
            user='root',
            password=pwd,
            charset='utf8mb4'
        )
        print(f"Connected to MySQL with password: '{pwd}'")
        with conn.cursor() as cursor:
            cursor.execute("CREATE DATABASE IF NOT EXISTS theatre_booking_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
            print("Successfully created database 'theatre_booking_db'!")
        conn.commit()
        conn.close()
        connected = True
        
        # Write .env with the working password
        with open('backend/.env', 'w') as f:
            f.write(f"""SECRET_KEY=cineverse-super-secret-key-cinema-theatre-booking-2026!
DEBUG=True
ALLOWED_HOSTS=*
DB_ENGINE=mysql
DB_NAME=theatre_booking_db
DB_USER=root
DB_PASSWORD={pwd}
DB_HOST=127.0.0.1
DB_PORT=3306
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000
SEAT_HOLD_DURATION_MINUTES=10
""")
        break
    except Exception as e:
        print(f"Failed with password '{pwd}': {e}")

if not connected:
    print("Could not connect with common passwords.")
