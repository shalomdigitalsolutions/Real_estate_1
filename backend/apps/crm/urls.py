from django.urls import path
from . import views

urlpatterns = [
    path('enquiries/', views.create_enquiry, name='api-create-enquiry'),
    path('enquiries/<str:uid>/', views.update_enquiry, name='api-update-enquiry'),
    path('customer/enquiries/', views.customer_enquiries, name='api-customer-enquiries'),
    path('agent/enquiries/', views.agent_enquiries, name='api-agent-enquiries'),
    path('site-visits/', views.create_site_visit, name='api-create-visit'),
    path('site-visits/<str:uid>/', views.update_site_visit, name='api-update-visit'),
    path('customer/site-visits/', views.customer_site_visits, name='api-customer-visits'),
    path('agent/site-visits/', views.agent_site_visits, name='api-agent-visits'),
]
