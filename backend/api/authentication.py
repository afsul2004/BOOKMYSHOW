from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from rest_framework import authentication, exceptions

from .models import User

TOKEN_SALT = "cineverse-auth-token-v1"
TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7  # 7 days


def create_auth_token(user):
    """Generates a signed stateless token bound to user ID and password hash prefix."""
    signer = TimestampSigner(salt=TOKEN_SALT)
    pwd_fragment = (user.password or "")[-12:]
    return signer.sign(f"{user.pk}:{pwd_fragment}")


class SignedTokenAuthentication(authentication.BaseAuthentication):
    """
    Authenticates requests carrying `Authorization: Bearer <token>`.
    Works reliably across cross-origin deployments (e.g. GitHub Pages -> Vercel)
    even when third-party cookies are blocked by the browser.
    """

    keyword = "Bearer"

    def authenticate(self, request):
        auth_header = authentication.get_authorization_header(request).decode("utf-8")
        if not auth_header:
            return None

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != self.keyword.lower():
            return None

        raw_token = parts[1].strip()
        if not raw_token:
            return None

        signer = TimestampSigner(salt=TOKEN_SALT)
        try:
            unsigned = signer.unsign(raw_token, max_age=TOKEN_MAX_AGE_SECONDS)
            user_id_str, pwd_fragment = unsigned.split(":", 1)
            user = User.objects.get(pk=int(user_id_str))
        except (BadSignature, SignatureExpired, ValueError, User.DoesNotExist):
            raise exceptions.AuthenticationFailed("Invalid or expired authentication token.")

        if not user.is_active or (user.password or "")[-12:] != pwd_fragment:
            raise exceptions.AuthenticationFailed("Authentication token is no longer valid.")

        return (user, raw_token)
