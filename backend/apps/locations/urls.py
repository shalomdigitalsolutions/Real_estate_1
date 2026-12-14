from django.urls import path
from . import views

urlpatterns = [
    path('locations/states/', views.list_states, name='api-states'),
    path('locations/districts/', views.list_districts, name='api-districts'),
    path('locations/cities/', views.list_cities, name='api-cities'),
    path('locations/localities/', views.list_localities, name='api-localities'),
    path('admin/locations/', views.admin_locations_view, name='api-admin-locations'),
]
