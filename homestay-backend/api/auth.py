import os
import jwt
from dotenv import load_dotenv
from jwt import PyJWKClient
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from .models import Profile

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
if not SUPABASE_URL:
    raise RuntimeError("SUPABASE_URL is missing from .env")

jwks_client = PyJWKClient(f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json")


class SupabaseUser:
    """Simple user object: who they are and their role."""
    is_authenticated = True

    def __init__(self, user_id, role):
        self.id = user_id
        self.role = role


class SupabaseAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return None  # no token: request stays anonymous

        token = header.split(" ", 1)[1]
        try:
            signing_key = jwks_client.get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=["ES256"],
                audience="authenticated",
            )
        except Exception as e:
            print("JWT ERROR:", type(e).__name__, e)
            raise AuthenticationFailed("Invalid or expired token.")
        user_id = payload["sub"]
        profile = Profile.objects.filter(id=user_id).first()
        if profile is None:
            raise AuthenticationFailed("User has no profile or role.")

        return (SupabaseUser(user_id, profile.role), token)