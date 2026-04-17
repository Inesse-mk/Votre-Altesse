from django.urls import path, include
from health.views import home
from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.authtoken.views import obtain_auth_token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth.models import User


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    return Response({
        "id":       request.user.id,
        "username": request.user.username,
        "email":    request.user.email,
        "is_staff": request.user.is_staff,
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get("username", "").strip()
    email    = request.data.get("email", "").strip()
    password = request.data.get("password", "")

    if not username or not password:
        return Response({"error": "Champs obligatoires manquants."}, status=400)
    if User.objects.filter(username=username).exists():
        return Response({"username": "Ce nom d'utilisateur est déjà pris."}, status=400)
    if email and User.objects.filter(email=email).exists():
        return Response({"email": "Cet email est déjà utilisé."}, status=400)

    user = User.objects.create_user(username=username, email=email, password=password)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key}, status=201)


urlpatterns = [
    path('', home, name='home'),
    path('api/health/', include('health.urls')),
    path('admin/', admin.site.urls),
    path('api/catalog/', include('catalog.urls')),
    path('api/auth/login/', obtain_auth_token),
    path('api/auth/me/', me),
    path('api/auth/register/', register),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)