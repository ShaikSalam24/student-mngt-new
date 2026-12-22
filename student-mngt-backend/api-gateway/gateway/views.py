import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from decouple import config
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView


SERVICE_URLS = {
    "auth": config("AUTH_SERVICE_URL", default="http://127.0.0.1:8000"),
    "students": config(
        "STUDENT_SERVICE_URL",
        default="http://127.0.0.1:8001",
    ),
    "faculty": config(
        "FACULTY_SERVICE_URL",
        default="http://127.0.0.1:8002",
    ),
    "parents": config(
        "PARENT_SERVICE_URL",
        default="http://127.0.0.1:8003",
    ),
    "operations": config(
        "OPERATIONS_SERVICE_URL",
        default="http://127.0.0.1:8004",
    ),
}

PUBLIC_AUTH_PATHS = {
    "login/",
    "register/",
    "token/refresh/",
}


class HealthView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok", "service": "api-gateway"})


class ProxyView(APIView):
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        service = self.kwargs.get("service")
        path = self.kwargs.get("path", "")

        if service == "auth" and path in PUBLIC_AUTH_PATHS:
            return [AllowAny()]

        return [IsAuthenticated()]

    def proxy(self, request):
        service = self.kwargs["service"]
        path = self.kwargs.get("path", "")
        base_url = SERVICE_URLS[service].rstrip("/")
        upstream_url = f"{base_url}/api/{service}/{path}"

        query_string = request.META.get("QUERY_STRING")
        if query_string:
            upstream_url = f"{upstream_url}?{query_string}"

        headers = {}
        for header_name in ("Authorization", "Accept", "Content-Type"):
            meta_name = (
                "CONTENT_TYPE"
                if header_name == "Content-Type"
                else f"HTTP_{header_name.upper().replace('-', '_')}"
            )
            value = request.META.get(meta_name)
            if value:
                headers[header_name] = value

        body = None
        if request.method not in {"GET", "HEAD"}:
            body = request.body or None

        upstream_request = Request(
            upstream_url,
            data=body,
            headers=headers,
            method=request.method,
        )

        content_type = ""

        try:
            with urlopen(upstream_request, timeout=15) as upstream:
                response_status = upstream.status
                response_body = upstream.read()
                content_type = upstream.headers.get("Content-Type", "")
        except HTTPError as error:
            response_status = error.code
            response_body = error.read()
            content_type = error.headers.get("Content-Type", "")
        except URLError:
            return Response(
                {"error": "The requested backend service is unavailable."},
                status=503,
            )

        if not response_body:
            return Response(status=response_status)

        if "application/json" in content_type:
            try:
                return Response(
                    json.loads(response_body.decode("utf-8")),
                    status=response_status,
                )
            except (UnicodeDecodeError, json.JSONDecodeError):
                pass

        return Response(
            {"detail": response_body.decode("utf-8", errors="replace")},
            status=response_status,
        )

    def get(self, request, *args, **kwargs):
        return self.proxy(request)

    def post(self, request, *args, **kwargs):
        return self.proxy(request)

    def put(self, request, *args, **kwargs):
        return self.proxy(request)

    def patch(self, request, *args, **kwargs):
        return self.proxy(request)

    def delete(self, request, *args, **kwargs):
        return self.proxy(request)

    def head(self, request, *args, **kwargs):
        return self.proxy(request)
