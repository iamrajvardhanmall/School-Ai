from django.contrib import admin
from django.urls import path
from school_ai.api.views import chat_view, health_view

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_view, name="health"),
    path("api/chat/", chat_view, name="chat"),
]
