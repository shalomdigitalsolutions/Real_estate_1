from django.contrib import admin
from .models import User, CustomerProfile, AgentProfile, Builder

admin.site.register(User)
admin.site.register(CustomerProfile)
admin.site.register(AgentProfile)
admin.site.register(Builder)
