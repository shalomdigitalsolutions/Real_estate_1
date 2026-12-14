import uuid
from django.conf import settings
from django.db import models


class SubscriptionPlan(models.Model):
    name = models.CharField(max_length=100, unique=True)
    price_inr = models.PositiveIntegerField(default=0)
    duration_days = models.PositiveIntegerField(default=30)
    duration_label = models.CharField(max_length=50, default='30 Days')
    listings_limit = models.PositiveIntegerField(default=2)
    featured_slots = models.PositiveIntegerField(default=0)
    badge = models.CharField(max_length=40, default='Standard')
    features_json = models.JSONField(default=list)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'subscription_plans'

    def __str__(self):
        return f"{self.name} (₹{self.price_inr})"


class Payment(models.Model):
    STATUS_CREATED = 'created'
    STATUS_PAID = 'paid'
    STATUS_FAILED = 'failed'
    STATUS_REFUNDED = 'refunded'
    STATUS_CHOICES = [
        (STATUS_CREATED, 'Created'),
        (STATUS_PAID, 'Paid'),
        (STATUS_FAILED, 'Failed'),
        (STATUS_REFUNDED, 'Refunded'),
    ]

    payment_uid = models.CharField(max_length=32, unique=True, db_index=True)
    order_id = models.CharField(max_length=120, unique=True)
    razorpay_payment_id = models.CharField(max_length=120, blank=True, default='')
    razorpay_signature = models.CharField(max_length=255, blank=True, default='')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='payments')
    user_name = models.CharField(max_length=150)
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.SET_NULL, null=True, blank=True)
    plan_name = models.CharField(max_length=100)
    amount_inr = models.PositiveIntegerField(default=0)
    method = models.CharField(max_length=80, default='Razorpay')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_CREATED, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'payments'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.payment_uid:
            self.payment_uid = f"PAY-{uuid.uuid4().hex[:6].upper()}"
        super().save(*args, **kwargs)


class Banner(models.Model):
    title = models.CharField(max_length=200)
    subtitle = models.TextField(blank=True, default='')
    cta_text = models.CharField(max_length=80, default='Explore Properties')
    cta_link = models.CharField(max_length=200, default='property-listing.html')
    image = models.ImageField(upload_to='banners/', blank=True, null=True)
    static_image_path = models.CharField(max_length=255, blank=True, default='assets/images/banners/hero-indian-apartments.jpg')
    display_order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'banners'
        ordering = ['display_order', 'id']


class Advertisement(models.Model):
    title = models.CharField(max_length=180)
    placement = models.CharField(max_length=100)
    client_name = models.CharField(max_length=120)
    status = models.CharField(max_length=20, default='active')
    clicks = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'advertisements'


class Testimonial(models.Model):
    name = models.CharField(max_length=120)
    city = models.CharField(max_length=100)
    rating = models.PositiveSmallIntegerField(default=5)
    review = models.TextField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'testimonials'


class CMSPage(models.Model):
    slug = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=200)
    body = models.TextField()
    extra_json = models.JSONField(default=dict, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'cms_pages'


class SEOMetadata(models.Model):
    site_title = models.CharField(max_length=220, default='IndiaPropertyHub | Buy, Rent & Invest in Indian Real Estate')
    meta_description = models.TextField(default='')
    robots_txt = models.TextField(default='User-agent: *\nAllow: /\nDisallow: /admin/')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'seo_metadata'


class SiteSetting(models.Model):
    site_name = models.CharField(max_length=120, default='IndiaPropertyHub')
    tagline = models.CharField(max_length=180, default='Buy · Rent · Invest in India')
    support_phone = models.CharField(max_length=40, default='+91 1800-120-4800')
    support_email = models.EmailField(default='support@indiapropertyhub.in')
    office_address = models.CharField(max_length=300, default='Financial District, Gachibowli, Hyderabad - 500032')
    currency = models.CharField(max_length=20, default='INR (₹)')
    timezone = models.CharField(max_length=40, default='Asia/Kolkata')
    auto_approve_listings = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'site_settings'


class Notification(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True, related_name='notifications')
    title = models.CharField(max_length=180)
    message = models.TextField()
    target_role = models.CharField(max_length=20, default='all', db_index=True)
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']


class ActivityLog(models.Model):
    actor = models.CharField(max_length=150)
    action = models.CharField(max_length=350)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'activity_logs'
        ordering = ['-created_at']
