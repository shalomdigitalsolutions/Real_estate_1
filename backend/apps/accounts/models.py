import re
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.db import models


def validate_indian_phone(value: str):
    cleaned = re.sub(r'[\s\-]', '', value or '')
    if not re.match(r'^(\+91)?[6-9]\d{9}$', cleaned):
        raise ValidationError('Enter a valid 10-digit Indian mobile number (+91).')


class User(AbstractUser):
    ROLE_CUSTOMER = 'customer'
    ROLE_AGENT = 'agent'
    ROLE_ADMIN = 'admin'
    ROLE_CHOICES = [
        (ROLE_CUSTOMER, 'Customer'),
        (ROLE_AGENT, 'Owner / Agent / Builder'),
        (ROLE_ADMIN, 'Super Admin'),
    ]

    STATUS_ACTIVE = 'active'
    STATUS_BLOCKED = 'blocked'
    STATUS_SUSPENDED = 'suspended'
    STATUS_CHOICES = [
        (STATUS_ACTIVE, 'Active'),
        (STATUS_BLOCKED, 'Blocked'),
        (STATUS_SUSPENDED, 'Suspended'),
    ]

    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20, validators=[validate_indian_phone], db_index=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_CUSTOMER, db_index=True)
    account_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_ACTIVE, db_index=True)
    is_email_verified = models.BooleanField(default=False)
    is_phone_verified = models.BooleanField(default=False)
    city = models.CharField(max_length=100, blank=True, default='')
    state = models.CharField(max_length=100, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'full_name', 'phone']

    class Meta:
        db_table = 'users'
        indexes = [
            models.Index(fields=['role', 'account_status']),
        ]

    def __str__(self):
        return f"{self.full_name} ({self.email}) [{self.role}]"


class CustomerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='customer_profile')
    preferred_city = models.CharField(max_length=100, blank=True, default='')
    budget_min = models.BigIntegerField(null=True, blank=True)
    budget_max = models.BigIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'customer_profiles'

    def __str__(self):
        return f"CustomerProfile: {self.user.email}"


class AgentProfile(models.Model):
    ACCOUNT_OWNER = 'Owner'
    ACCOUNT_AGENT = 'Agent'
    ACCOUNT_BUILDER = 'Builder'
    ACCOUNT_CHOICES = [
        (ACCOUNT_OWNER, 'Owner'),
        (ACCOUNT_AGENT, 'Agent'),
        (ACCOUNT_BUILDER, 'Builder'),
    ]

    VERIFY_PENDING = 'pending'
    VERIFY_VERIFIED = 'verified'
    VERIFY_REJECTED = 'rejected'
    VERIFY_SUSPENDED = 'suspended'
    VERIFY_CHOICES = [
        (VERIFY_PENDING, 'Pending'),
        (VERIFY_VERIFIED, 'Verified'),
        (VERIFY_REJECTED, 'Rejected'),
        (VERIFY_SUSPENDED, 'Suspended'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='agent_profile')
    account_type = models.CharField(max_length=20, choices=ACCOUNT_CHOICES, default=ACCOUNT_AGENT)
    business_name = models.CharField(max_length=180, blank=True, default='')
    rera_number = models.CharField(max_length=100, blank=True, default='', db_index=True)
    experience_years = models.CharField(max_length=50, blank=True, default='1 Year')
    speciality = models.CharField(max_length=255, blank=True, default='')
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.5)
    deals_closed = models.PositiveIntegerField(default=0)
    verification_status = models.CharField(max_length=20, choices=VERIFY_CHOICES, default=VERIFY_PENDING, db_index=True)
    active_plan_name = models.CharField(max_length=100, blank=True, default='Starter Owner')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'agent_profiles'

    def __str__(self):
        return f"{self.user.full_name} - {self.business_name or self.account_type}"


class Builder(models.Model):
    name = models.CharField(max_length=180, unique=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, blank=True, default='')
    projects_count = models.PositiveIntegerField(default=0)
    rera_number = models.CharField(max_length=100, blank=True, default='')
    status = models.CharField(max_length=20, default='verified')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'builders'

    def __str__(self):
        return self.name
