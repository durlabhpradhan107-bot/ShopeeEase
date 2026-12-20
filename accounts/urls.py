from django.urls import path
from .views import (
    AdminLoginView,
    AdminLogoutView,
    AdminMeView,
    AdminTokenRefreshView,
)

urlpatterns = [
    path('login/', AdminLoginView.as_view(), name='admin-login'),
    path('token/refresh/', AdminTokenRefreshView.as_view(), name='admin-token-refresh'),
    path('logout/', AdminLogoutView.as_view(), name='admin-logout'),
    path('me/', AdminMeView.as_view(), name='admin-me'),
]
