from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken


class AuthenticatedUser:
    def __init__(self, claims):
        self.pk = claims.get("user_id")
        self.id = self.pk
        self.role = claims.get("role")
        self.status = claims.get("status")
        self.email = claims.get("email")
        self.full_name = claims.get("full_name")
        self.is_authenticated = True
        self.is_active = self.status != "SUSPENDED"

    @property
    def is_anonymous(self):
        return False


class StatelessJWTAuthentication(JWTAuthentication):
    def get_user(self, validated_token):
        user_id = validated_token.get("user_id")

        if not user_id:
            raise InvalidToken("Token does not contain a user identifier.")

        return AuthenticatedUser(validated_token)
