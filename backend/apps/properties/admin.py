from django.contrib import admin
from .models import Amenity, Property, PropertyImage, PropertyDocument, Project, Favourite, PropertyComparison

admin.site.register(Amenity)
admin.site.register(Property)
admin.site.register(PropertyImage)
admin.site.register(PropertyDocument)
admin.site.register(Project)
admin.site.register(Favourite)
admin.site.register(PropertyComparison)
