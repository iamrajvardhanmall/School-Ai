from rest_framework.decorators import api_view
from rest_framework.response import Response

from school_ai.assistant import process_request


@api_view(["GET"])
def health_view(request):
    return Response({"status": "ok", "project": "School AI"})


@api_view(["POST"])
def chat_view(request):
    payload = request.data or {}
    result = process_request(payload)
    return Response(result)
