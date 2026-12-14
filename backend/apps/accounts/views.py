from django.contrib.auth import login, logout, update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.middleware.csrf import get_token
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from .models import User, AgentProfile
from .permissions import IsAgentOrOwner
from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserSerializer,
    PublicAgentSerializer,
)


class LoginThrottle(ScopedRateThrottle):
    scope = 'auth_login'


def role_redirect_url(role: str) -> str:
    if role == 'admin':
        return '/admin/index.html'
    if role == 'agent':
        return '/agent/dashboard.html'
    return '/customer/dashboard.html'


@api_view(['GET'])
@permission_classes([AllowAny])
def csrf_cookie_view(request):
    return Response({'csrfToken': get_token(request)})


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    login(request, user)
    return Response({
        'user': UserSerializer(user).data,
        'redirect_url': role_redirect_url(user.role),
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data['user']
    login(request, user)
    return Response({
        'user': UserSerializer(user).data,
        'redirect_url': role_redirect_url(user.role),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    logout(request)
    return Response({'detail': 'Logged out successfully.'})


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def me_view(request):
    user = request.user
    if request.method == 'GET':
        return Response({'user': UserSerializer(user).data})

    allowed = ['full_name', 'phone', 'city', 'state']
    for field in allowed:
        if field in request.data:
            setattr(user, field, str(request.data[field]).strip())
    user.full_clean(exclude=['password'])
    user.save()

    if user.role == 'agent' and hasattr(user, 'agent_profile'):
        ap = user.agent_profile
        for f in ['business_name', 'rera_number', 'speciality', 'experience_years']:
            if f in request.data:
                setattr(ap, f, str(request.data[f]).strip())
        ap.save()

    return Response({'user': UserSerializer(user).data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    current = request.data.get('current_password', '')
    new_pw = request.data.get('new_password', '')
    if not request.user.check_password(current):
        return Response({'detail': 'Current password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
    validate_password(new_pw, request.user)
    request.user.set_password(new_pw)
    request.user.save()
    update_session_auth_hash(request, request.user)
    return Response({'detail': 'Password updated successfully.'})


@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password_view(request):
    email = (request.data.get('email') or '').strip().lower()
    user = User.objects.filter(email__iexact=email).first()
    if user:
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        # Hook for SMTP email sending (django.core.mail.send_mail)
        return Response({
            'detail': 'If that email exists, password reset instructions have been prepared.',
            'reset_uid': uid,
            'reset_token': token,
        })
    return Response({'detail': 'If that email exists, password reset instructions have been prepared.'})


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password_confirm_view(request):
    uidb64 = request.data.get('uid', '')
    token = request.data.get('token', '')
    new_pw = request.data.get('new_password', '')
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except Exception:
        return Response({'detail': 'Invalid reset link.'}, status=status.HTTP_400_BAD_REQUEST)

    if not default_token_generator.check_token(user, token):
        return Response({'detail': 'Expired or invalid reset token.'}, status=status.HTTP_400_BAD_REQUEST)
    validate_password(new_pw, user)
    user.set_password(new_pw)
    user.save()
    return Response({'detail': 'Password reset successful. Please log in.'})


@api_view(['GET'])
@permission_classes([AllowAny])
def public_agents_list(request):
    qs = AgentProfile.objects.select_related('user').filter(user__account_status='active')
    q = (request.query_params.get('q') or '').strip()
    if q:
        from django.db.models import Q
        qs = qs.filter(
            Q(user__full_name__icontains=q) |
            Q(business_name__icontains=q) |
            Q(user__city__icontains=q) |
            Q(rera_number__icontains=q)
        )
    return Response(PublicAgentSerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_agent_detail(request, pk):
    agent = AgentProfile.objects.select_related('user').filter(pk=pk, user__account_status='active').first()
    if not agent:
        return Response({'detail': 'Agent not found.'}, status=status.HTTP_404_NOT_FOUND)
    return Response(PublicAgentSerializer(agent).data)
