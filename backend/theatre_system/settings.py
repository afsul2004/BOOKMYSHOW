import os
import importlib.util
import urllib.parse
from pathlib import Path
from dotenv import load_dotenv

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / '.env')

IS_VERCEL = os.environ.get('VERCEL') == '1' or bool(os.environ.get('VERCEL_ENV'))
HAS_WHITENOISE = importlib.util.find_spec('whitenoise') is not None

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = os.environ.get('SECRET_KEY', 'cineverse-insecure-prod-key-theatre-ticket-2026')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = os.environ.get('DEBUG', 'False' if IS_VERCEL else 'True').lower() == 'true'

ALLOWED_HOSTS = [
    h.strip() for h in os.environ.get('ALLOWED_HOSTS', '*').split(',') if h.strip()
] or ['*']

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Third party packages
    'rest_framework',
    'corsheaders',
    
    # Custom apps
    'api.apps.ApiConfig',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    *(
        ['whitenoise.middleware.WhiteNoiseMiddleware']
        if HAS_WHITENOISE else []
    ),
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'theatre_system.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'theatre_system.wsgi.application'

# Database Configuration (Postgres via DATABASE_URL/POSTGRES_URL on Vercel/Neon, else MySQL/SQLite locally)
POSTGRES_CONN_URL = (
    os.environ.get('DATABASE_URL_POOLED')
    or os.environ.get('POSTGRES_URL')
    or os.environ.get('DATABASE_URL')
)

if POSTGRES_CONN_URL and POSTGRES_CONN_URL.startswith(('postgres://', 'postgresql://')):
    url = urllib.parse.urlparse(POSTGRES_CONN_URL)
    query_params = urllib.parse.parse_qs(url.query)
    db_options = {}
    if 'sslmode' in query_params:
        db_options['sslmode'] = query_params['sslmode'][0]
    elif url.hostname not in ('localhost', '127.0.0.1'):
        db_options['sslmode'] = 'require'

    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': url.path.lstrip('/'),
            'USER': urllib.parse.unquote(url.username or ''),
            'PASSWORD': urllib.parse.unquote(url.password or ''),
            'HOST': url.hostname,
            'PORT': str(url.port or 5432),
            'CONN_MAX_AGE': 0,
            'OPTIONS': db_options,
        }
    }
else:
    DB_ENGINE = os.environ.get('DB_ENGINE', 'mysql').lower()
    DB_NAME = os.environ.get('DB_NAME', 'theatre_booking_db')
    DB_USER = os.environ.get('DB_USER', 'root')
    DB_PASSWORD = os.environ.get('DB_PASSWORD', 'root')
    DB_HOST = os.environ.get('DB_HOST', '127.0.0.1')
    DB_PORT = os.environ.get('DB_PORT', '3306')

    def is_mysql_available(host, port):
        import socket
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s.settimeout(1.0)
            s.connect((host, int(port)))
            s.close()
            return True
        except Exception:
            return False

    if DB_ENGINE == 'mysql' and is_mysql_available(DB_HOST, DB_PORT):
        try:
            import pymysql
            pymysql.install_as_MySQLdb()
            DATABASES = {
                'default': {
                    'ENGINE': 'django.db.backends.mysql',
                    'NAME': DB_NAME,
                    'USER': DB_USER,
                    'PASSWORD': DB_PASSWORD,
                    'HOST': DB_HOST,
                    'PORT': DB_PORT,
                    'OPTIONS': {
                        'charset': 'utf8mb4',
                        'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
                    }
                }
            }
            print(f"[Database] Connected to MySQL database '{DB_NAME}' at {DB_HOST}:{DB_PORT}")
        except Exception as e:
            print(f"[Database] MySQL connection error ({e}). Using SQLite fallback.")
            DATABASES = {
                'default': {
                    'ENGINE': 'django.db.backends.sqlite3',
                    'NAME': BASE_DIR / 'theatre_booking.sqlite3',
                }
            }
    else:
        print("[Database] MySQL server is not currently reachable or DB_ENGINE=sqlite. Using SQLite database.")
        sqlite_path = Path('/tmp/theatre_booking.sqlite3') if IS_VERCEL else (BASE_DIR / 'theatre_booking.sqlite3')
        DATABASES = {
            'default': {
                'ENGINE': 'django.db.backends.sqlite3',
                'NAME': sqlite_path,
            }
        }

# Custom User Model
AUTH_USER_MODEL = 'api.User'

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', 'OPTIONS': {'min_length': 6}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
if HAS_WHITENOISE and (IS_VERCEL or not DEBUG):
    STORAGES = {
        'default': {
            'BACKEND': 'django.core.files.storage.FileSystemStorage',
        },
        'staticfiles': {
            'BACKEND': 'whitenoise.storage.CompressedStaticFilesStorage',
        },
    }

# Media files (posters, generated PDF tickets)
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# REST Framework Configuration with Signed Token + CSRF-exempt Session Auth for decoupled SPA
from rest_framework.authentication import SessionAuthentication

class CsrfExemptSessionAuthentication(SessionAuthentication):
    def enforce_csrf(self, request):
        return  # Exempt CSRF checks for decoupled SPA REST API

REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ],
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'api.authentication.SignedTokenAuthentication',
        'theatre_system.settings.CsrfExemptSessionAuthentication',
        'rest_framework.authentication.BasicAuthentication',
    ],
    'DATETIME_FORMAT': '%Y-%m-%d %H:%M:%S',
}

# Cross-origin cookie support for decoupled HTTPS frontends (GitHub Pages -> Vercel)
if not DEBUG:
    SESSION_COOKIE_SAMESITE = 'None'
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SAMESITE = 'None'
    CSRF_COOKIE_SECURE = True
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

# CORS Configuration (Strict origins with credentials, configurable via env)
_default_cors_origins = [
    "http://localhost:5178",
    "http://127.0.0.1:5178",
    "http://localhost:5180",
    "http://127.0.0.1:5180",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://afsul2004.github.io",
]
_env_cors_origins = [
    o.strip().rstrip('/')
    for o in os.environ.get('CORS_ALLOWED_ORIGINS', '').split(',')
    if o.strip()
]

CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOWED_ORIGINS = list(dict.fromkeys(_default_cors_origins + _env_cors_origins))
CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^http://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|172\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$",
    r"^https://[a-zA-Z0-9-]+\.github\.io$",
    r"^https://[a-zA-Z0-9-]+\.vercel\.app$",
]
CSRF_TRUSTED_ORIGINS = list(dict.fromkeys([
    "https://afsul2004.github.io",
    "https://*.github.io",
    "https://*.vercel.app",
    *_env_cors_origins,
]))

# Business Logic Settings
SEAT_HOLD_DURATION_MINUTES = int(os.environ.get('SEAT_HOLD_DURATION_MINUTES', 10))
CONVENIENCE_FEE = 30.00
TAX_PERCENTAGE = 0.18  # 18% GST / Sales tax
