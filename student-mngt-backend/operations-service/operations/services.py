import base64
import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.mail import send_mail
from smtplib import SMTPException


class EmailDeliveryError(Exception):
    pass


def _auth_request(request, path):
    auth_url = settings.AUTH_SERVICE_URL.rstrip("/")
    url = f"{auth_url}{path}"
    authorization = request.META.get("HTTP_AUTHORIZATION")

    headers = {"Accept": "application/json"}
    if authorization:
        headers["Authorization"] = authorization

    upstream_request = Request(url, headers=headers)

    try:
        with urlopen(upstream_request, timeout=15) as upstream:
            return json.loads(upstream.read().decode("utf-8"))
    except HTTPError as error:
        body = error.read().decode("utf-8", errors="replace")
        raise EmailDeliveryError(
            f"Auth service returned {error.code}: {body}"
        ) from error
    except (URLError, json.JSONDecodeError, UnicodeDecodeError) as error:
        raise EmailDeliveryError(
            "Unable to retrieve recipient details from the auth service."
        ) from error


def get_recipients(request, role=None, user_id=None):
    query = []
    if role:
        query.append(f"role={role}")
    if user_id:
        query.append(f"user_id={user_id}")

    path = "/api/auth/users/recipients/"
    if query:
        path = f"{path}?{'&'.join(query)}"

    data = _auth_request(request, path)
    return data.get("recipients", [])


def get_current_user(request):
    return _auth_request(request, "/api/auth/me/")


def get_parent_student_ids(request):
    parent_url = settings.PARENT_SERVICE_URL.rstrip("/")
    url = f"{parent_url}/api/parents/relationships/"
    authorization = request.META.get("HTTP_AUTHORIZATION")
    headers = {"Accept": "application/json"}

    if authorization:
        headers["Authorization"] = authorization

    upstream_request = Request(url, headers=headers)

    try:
        with urlopen(upstream_request, timeout=15) as upstream:
            data = json.loads(upstream.read().decode("utf-8"))
    except HTTPError as error:
        body = error.read().decode("utf-8", errors="replace")
        raise EmailDeliveryError(
            f"Parent service returned {error.code}: {body}"
        ) from error
    except (URLError, json.JSONDecodeError, UnicodeDecodeError) as error:
        raise EmailDeliveryError(
            "Unable to retrieve parent relationships."
        ) from error

    relationships = data if isinstance(data, list) else data.get("results", [])
    return [
        relationship["student_auth_user_id"]
        for relationship in relationships
        if relationship.get("status") == "ACTIVE"
    ]


def send_email(subject, message, recipient_emails):
    if not recipient_emails:
        raise EmailDeliveryError("No recipient email addresses were found.")

    try:
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            recipient_emails,
            fail_silently=False,
        )
    except SMTPException as error:
        raise EmailDeliveryError(
            f"SMTP delivery failed: {error}"
        ) from error


def create_razorpay_order(amount, receipt):
    key_id = settings.RAZORPAY_KEY_ID
    key_secret = settings.RAZORPAY_KEY_SECRET
    credentials = base64.b64encode(
        f"{key_id}:{key_secret}".encode("utf-8")
    ).decode("ascii")

    payload = json.dumps({
        "amount": int(amount * 100),
        "currency": "INR",
        "receipt": receipt[:40],
    }).encode("utf-8")

    request = Request(
        "https://api.razorpay.com/v1/orders",
        data=payload,
        headers={
            "Authorization": f"Basic {credentials}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urlopen(request, timeout=15) as response:
            return json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        body = error.read().decode("utf-8", errors="replace")
        raise EmailDeliveryError(
            f"Razorpay returned {error.code}: {body}"
        ) from error
    except (URLError, json.JSONDecodeError, UnicodeDecodeError) as error:
        raise EmailDeliveryError(
            "Unable to create a Razorpay payment order."
        ) from error
