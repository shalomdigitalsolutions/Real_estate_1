import uuid
from django.conf import settings
from django.db import models
from properties.models import Property


class Enquiry(models.Model):
    STATUS_CHOICES = [
        ('New', 'New'),
        ('Contacted', 'Contacted'),
        ('Interested', 'Interested'),
        ('Site Visit Scheduled', 'Site Visit Scheduled'),
        ('Negotiation', 'Negotiation'),
        ('Converted', 'Converted'),
        ('Closed', 'Closed'),
        ('Not Interested', 'Not Interested'),
    ]

    enquiry_uid = models.CharField(max_length=32, unique=True, db_index=True)
    property = models.ForeignKey(Property, on_delete=models.SET_NULL, null=True, blank=True, related_name='enquiries')
    property_title = models.CharField(max_length=220)
    city_name = models.CharField(max_length=100, blank=True, default='')
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='submitted_enquiries')
    agent = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='received_enquiries')

    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=25)
    message = models.TextField()
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='New', db_index=True)
    internal_note = models.TextField(blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'enquiries'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.enquiry_uid:
            self.enquiry_uid = f"ENQ-{uuid.uuid4().hex[:6].upper()}"
        super().save(*args, **kwargs)


class EnquiryNote(models.Model):
    enquiry = models.ForeignKey(Enquiry, on_delete=models.CASCADE, related_name='notes')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    note = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'enquiry_notes'
        ordering = ['-created_at']


class SiteVisit(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('rejected', 'Rejected'),
        ('rescheduled', 'Rescheduled'),
        ('cancelled', 'Cancelled'),
    ]

    visit_uid = models.CharField(max_length=32, unique=True, db_index=True)
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='site_visits')
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='customer_visits')
    agent = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='agent_visits')

    customer_name = models.CharField(max_length=150)
    customer_phone = models.CharField(max_length=25)
    visit_date = models.CharField(max_length=20)  # DD-MM-YYYY
    time_slot = models.CharField(max_length=50)
    notes = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'site_visits'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.visit_uid:
            self.visit_uid = f"VST-{uuid.uuid4().hex[:6].upper()}"
        super().save(*args, **kwargs)
