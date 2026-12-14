from django.urls import path
from . import views

urlpatterns = [
    path('auth/csrf/', views.csrf_cookie_view, name='api-csrf'),
    path('auth/register/', views.register_view, name='api-register'),
    path('auth/login/', views.login_view, name='api-login'),
    path('auth/logout/', views.logout_view, name='api-logout'),
    path('auth/me/', views.me_view, name='api-me'),
    path('auth/change-password/', views.change_password_view, name='api-change-password'),
    path('auth/forgot-password/', views.forgot_password_view, name='api-forgot-password'),
    path('auth/reset-password-confirm/', views.reset_password_confirm_view, name='api-reset-password'),
    path('agents/', views.public_agents_list, name='api-agents-list'),
    path('agents/<int:pk>/', views.public_agent_detail, name='api-agent-detail'),
]
