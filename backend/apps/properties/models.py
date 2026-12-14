import uuid
from django.conf import settings
from django.db import models
from django.utils.text import slugify
from accounts.models import AgentProfile, Builder
from locations.models import State, District, City, Locality


class Amenity(models.Model):
    name = models.CharField(max_length=100, unique=True)
    icon = models.CharField(max_length=60, blank=True, default='check')

    class Meta:
        db_table = 'amenities'
        ordering = ['name']

    def __str__(self):
        return self.name


class Property(models.Model):
    STATUS_PENDING = 'pending'
    STATUS_ACTIVE = 'active'
    STATUS_REJECTED = 'rejected'
    STATUS_SOLD = 'sold'
    STATUS_RENTED = 'rented'
    STATUS_SUSPENDED = 'suspended'
    STATUS_DRAFT = 'draft'
    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_ACTIVE, 'Active'),
        (STATUS_REJECTED, 'Rejected'),
        (STATUS_SOLD, 'Sold'),
        (STATUS_RENTED, 'Rented'),
        (STATUS_SUSPENDED, 'Suspended'),
        (STATUS_DRAFT, 'Draft'),
    ]

    property_uid = models.CharField(max_length=32, unique=True, db_index=True)
    slug = models.SlugField(max_length=220, unique=True, db_index=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='properties')
    agent_profile = models.ForeignKey(AgentProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='properties')

    title = models.CharField(max_length=220)
    description = models.TextField()
    category = models.CharField(max_length=50, db_index=True)       # Buy, Rent, Commercial, Plots & Land, New Projects
    property_type = models.CharField(max_length=60, db_index=True)  # Apartment, Villa, Plot, Office Space, etc.

    state = models.ForeignKey(State, on_delete=models.PROTECT, related_name='properties', null=True, blank=True)
    district = models.ForeignKey(District, on_delete=models.PROTECT, related_name='properties', null=True, blank=True)
    city = models.ForeignKey(City, on_delete=models.PROTECT, related_name='properties', null=True, blank=True)
    locality = models.ForeignKey(Locality, on_delete=models.SET_NULL, related_name='properties', null=True, blank=True)
    locality_name = models.CharField(max_length=150, db_index=True)
    pin_code = models.CharField(max_length=6, db_index=True)
    full_address = models.CharField(max_length=350)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)

    expected_price = models.BigIntegerField(default=0, db_index=True)
    rent_amount = models.BigIntegerField(default=0)
    price_type = models.CharField(max_length=15, default='sale')  # sale | rent
    maintenance_charges = models.IntegerField(default=0)
    security_deposit = models.BigIntegerField(default=0)
    is_negotiable = models.BooleanField(default=True)

    bhk = models.PositiveSmallIntegerField(default=0, db_index=True)
    bathrooms = models.PositiveSmallIntegerField(default=0)
    balconies = models.PositiveSmallIntegerField(default=0)
    builtup_area = models.PositiveIntegerField(default=0, db_index=True)
    carpet_area = models.PositiveIntegerField(default=0)
    plot_area = models.PositiveIntegerField(default=0)
    area_unit = models.CharField(max_length=20, default='Sq.ft.')
    furnishing = models.CharField(max_length=40, default='Unfurnished', db_index=True)
    floor_number = models.CharField(max_length=40, blank=True, default='')
    total_floors = models.CharField(max_length=40, blank=True, default='')
    parking = models.CharField(max_length=60, blank=True, default='Available')
    property_age = models.CharField(max_length=50, blank=True, default='New Construction')
    possession_status = models.CharField(max_length=50, default='Ready to Move', db_index=True)

    posted_by = models.CharField(max_length=30, default='Owner')
    contact_name = models.CharField(max_length=150, blank=True, default='')
    contact_phone = models.CharField(max_length=25, blank=True, default='')
    rera_id = models.CharField(max_length=120, blank=True, default='')

    amenities = models.ManyToManyField(Amenity, blank=True, related_name='properties')

    approval_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING, db_index=True)
    rejection_reason = models.TextField(blank=True, default='')
    is_featured = models.BooleanField(default=False, db_index=True)
    is_verified = models.BooleanField(default=False, db_index=True)
    is_sample_demo = models.BooleanField(default=False)
    expiry_date = models.DateField(null=True, blank=True)
    is_deleted = models.BooleanField(default=False, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'properties'
        ordering = ['-is_featured', '-created_at']
        indexes = [
            models.Index(fields=['category', 'approval_status', 'is_deleted']),
            models.Index(fields=['city', 'expected_price']),
        ]

    def save(self, *args, **kwargs):
        if not self.property_uid:
            self.property_uid = f"IPH-{uuid.uuid4().hex[:6].upper()}"
        if not self.slug:
            base = slugify(f"{self.title}-{self.locality_name}")[:180] or 'property'
            self.slug = f"{base}-{self.property_uid.lower()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.property_uid} - {self.title}"


class PropertyImage(models.Model):
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='properties/%Y/%m/', blank=True, null=True)
    static_path = models.CharField(max_length=255, blank=True, default='')
    is_primary = models.BooleanField(default=False)
    display_order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'property_images'
        ordering = ['-is_primary', 'display_order', 'id']


class PropertyDocument(models.Model):
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='documents')
    document = models.FileField(upload_to='private_docs/%Y/%m/')
    doc_type = models.CharField(max_length=80, default='Ownership Document')
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'property_documents'


class Project(models.Model):
    project_uid = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=180)
    builder = models.ForeignKey(Builder, on_delete=models.SET_NULL, null=True, related_name='projects')
    builder_name = models.CharField(max_length=180)
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, related_name='projects')
    city_name = models.CharField(max_length=100)
    location_text = models.CharField(max_length=220)
    price_range = models.CharField(max_length=120)
    configuration = models.CharField(max_length=150)
    possession = models.CharField(max_length=80)
    rera_id = models.CharField(max_length=100, blank=True, default='')
    image_path = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'projects'

    def __str__(self):
        return self.name


class Favourite(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='favourites')
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='favourited_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'favourites'
        unique_together = ('user', 'property')


class PropertyComparison(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True, related_name='comparisons')
    session_key = models.CharField(max_length=64, blank=True, default='', db_index=True)
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='compared_in')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'property_comparisons'
