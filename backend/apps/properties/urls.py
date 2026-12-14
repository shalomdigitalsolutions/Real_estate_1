from django.urls import path
from . import views

urlpatterns = [
    path('properties/', views.properties_collection, name='api-properties'),
    path('properties/<str:uid_or_slug>/', views.property_detail_view, name='api-property-detail'),
    path('properties/<str:uid>/images/', views.upload_property_images, name='api-property-images'),
    path('properties/<str:uid>/images/<int:image_id>/', views.manage_property_image, name='api-property-image-manage'),
    path('properties/<str:uid>/documents/', views.upload_property_document, name='api-property-documents'),
    path('properties/<str:uid>/documents/<int:doc_id>/', views.download_private_document, name='api-property-document-download'),
    path('projects/', views.projects_list, name='api-projects'),
    path('agent/properties/', views.agent_properties_list, name='api-agent-properties'),
    path('favourites/', views.favourites_list, name='api-favourites'),
    path('favourites/toggle/', views.toggle_favourite, name='api-favourites-toggle'),
    path('comparisons/', views.comparisons_list, name='api-comparisons'),
    path('comparisons/toggle/', views.toggle_comparison, name='api-comparisons-toggle'),
    path('comparisons/clear/', views.clear_comparisons, name='api-comparisons-clear'),
]
