from django.urls import path
from . import views

urlpatterns = [
    path('public/home/', views.public_home_data, name='api-public-home'),
    path('cms/<slug:slug>/', views.public_cms_page, name='api-public-cms'),
    path('customer/dashboard/', views.customer_dashboard, name='api-customer-dashboard'),
    path('notifications/mark-read/', views.mark_notifications_read, name='api-notifications-read'),
    path('agent/dashboard/', views.agent_dashboard, name='api-agent-dashboard'),
    path('subscriptions/', views.list_subscription_plans, name='api-subscriptions'),
    path('agent/payments/', views.agent_payments_list, name='api-agent-payments'),
    path('payments/create-order/', views.create_payment_order, name='api-payment-create-order'),
    path('payments/verify/', views.verify_payment, name='api-payment-verify'),
    path('payments/webhook/', views.razorpay_webhook, name='api-payment-webhook'),

    # Super Admin APIs
    path('admin/dashboard/', views.admin_dashboard, name='api-admin-dashboard'),
    path('admin/properties/', views.admin_properties_list, name='api-admin-properties'),
    path('admin/properties/<str:uid>/review/', views.admin_review_property, name='api-admin-property-review'),
    path('admin/customers/', views.admin_customers_list, name='api-admin-customers'),
    path('admin/users/<int:user_id>/status/', views.admin_toggle_user_status, name='api-admin-user-status'),
    path('admin/agents/', views.admin_agents_and_builders, name='api-admin-agents'),
    path('admin/agents/<int:agent_id>/verify/', views.admin_verify_agent, name='api-admin-agent-verify'),
    path('admin/crm/', views.admin_crm_overview, name='api-admin-crm'),
    path('admin/subscription-plans/', views.admin_subscription_plans, name='api-admin-plans'),
    path('admin/payments/', views.admin_payments_list, name='api-admin-payments'),
    path('admin/payments/<str:uid>/refund/', views.admin_refund_payment, name='api-admin-refund'),
    path('admin/marketing/', views.admin_banners_marketing, name='api-admin-marketing'),
    path('admin/settings/', views.admin_settings_cms_seo, name='api-admin-settings'),
    path('admin/reports/<str:report_type>/', views.admin_export_report, name='api-admin-reports'),
]
