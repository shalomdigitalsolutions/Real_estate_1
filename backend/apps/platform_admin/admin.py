from django.contrib import admin
from .models import (
    SubscriptionPlan, Payment, Banner, Advertisement,
    Testimonial, CMSPage, SEOMetadata, SiteSetting, Notification, ActivityLog,
)

admin.site.register(SubscriptionPlan)
admin.site.register(Payment)
admin.site.register(Banner)
admin.site.register(Advertisement)
admin.site.register(Testimonial)
admin.site.register(CMSPage)
admin.site.register(SEOMetadata)
admin.site.register(SiteSetting)
admin.site.register(Notification)
admin.site.register(ActivityLog)
