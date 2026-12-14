from django.contrib import admin
from .models import Enquiry, EnquiryNote, SiteVisit

admin.site.register(Enquiry)
admin.site.register(EnquiryNote)
admin.site.register(SiteVisit)
