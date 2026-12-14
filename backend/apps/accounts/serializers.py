import re
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import User, CustomerProfile, AgentProfile, Builder, validate_indian_phone


class AgentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = AgentProfile
        fields = [
            'id', 'account_type', 'business_name', 'rera_number',
            'experience_years', 'speciality', 'rating', 'deals_closed',
            'verification_status', 'active_plan_name',
        ]
        read_only_fields = ['rating', 'deals_closed', 'verification_status']


class UserSerializer(serializers.ModelSerializer):
    agent_profile = AgentProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'phone', 'role', 'account_status',
            'is_email_verified', 'is_phone_verified', 'city', 'state',
            'created_at', 'agent_profile',
        ]
        read_only_fields = ['id', 'role', 'account_status', 'is_email_verified', 'is_phone_verified', 'created_at']


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20, validators=[validate_indian_phone])
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=['customer', 'agent'], default='customer')
    account_type = serializers.ChoiceField(choices=['Customer', 'Owner', 'Agent', 'Builder'], default='Customer')
    state = serializers.CharField(max_length=100, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)
    business_name = serializers.CharField(max_length=180, required=False, allow_blank=True)
    rera_number = serializers.CharField(max_length=100, required=False, allow_blank=True)

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return email

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        role = validated_data['role']
        email = validated_data['email']
        raw_phone = re.sub(r'[\s\-]', '', validated_data['phone'])
        phone = raw_phone if raw_phone.startswith('+91') else f'+91{raw_phone}'

        # Never allow public registration as admin
        if role not in ('customer', 'agent'):
            role = 'customer'

        user = User.objects.create_user(
            username=email,
            email=email,
            password=validated_data['password'],
            full_name=validated_data['full_name'].strip(),
            phone=phone,
            role=role,
            city=validated_data.get('city', ''),
            state=validated_data.get('state', ''),
        )
        if role == 'customer':
            CustomerProfile.objects.create(user=user, preferred_city=user.city)
        else:
            acc_type = validated_data.get('account_type', 'Agent')
            if acc_type == 'Customer':
                acc_type = 'Owner'
            AgentProfile.objects.create(
                user=user,
                account_type=acc_type,
                business_name=validated_data.get('business_name', ''),
                rera_number=validated_data.get('rera_number', ''),
                speciality=f"{user.city} Residential & Commercial" if user.city else '',
                verification_status='pending',
            )
        return user


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        ident = attrs['identifier'].strip()
        password = attrs['password']

        user_obj = User.objects.filter(email__iexact=ident).first()
        if not user_obj:
            cleaned_phone = re.sub(r'[\s\-]', '', ident)
            candidates = [cleaned_phone, f'+91{cleaned_phone}' if not cleaned_phone.startswith('+91') else cleaned_phone]
            user_obj = User.objects.filter(phone__in=candidates).first()

        if not user_obj:
            raise serializers.ValidationError('Invalid email/mobile or password.')

        user = authenticate(username=user_obj.email, password=password)
        if not user:
            raise serializers.ValidationError('Invalid email/mobile or password.')
        if user.account_status != 'active':
            raise serializers.ValidationError('This account is blocked or suspended. Contact support.')
        attrs['user'] = user
        return attrs


class PublicAgentSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.full_name')
    email = serializers.EmailField(source='user.email')
    phone = serializers.CharField(source='user.phone')
    city = serializers.CharField(source='user.city')
    state = serializers.CharField(source='user.state')

    class Meta:
        model = AgentProfile
        fields = [
            'id', 'name', 'email', 'phone', 'city', 'state',
            'account_type', 'business_name', 'rera_number',
            'experience_years', 'speciality', 'rating', 'deals_closed',
            'verification_status',
        ]


class BuilderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Builder
        fields = ['id', 'name', 'city', 'state', 'projects_count', 'rera_number', 'status', 'created_at']
