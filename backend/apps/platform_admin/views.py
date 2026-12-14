import csv
import hashlib
import hmac
import uuid
from django.conf import settings
from django.db.models import Count, Sum, Q
from django.db.models.functions import TruncMonth
from django.http import HttpResponse
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from accounts.models import User, AgentProfile, Builder
from accounts.permissions import IsAgentOrOwner, IsSuperAdmin
from accounts.serializers import UserSerializer, PublicAgentSerializer, BuilderSerializer
from locations.models import City
from locations.serializers import CitySerializer
from properties.models import Property, Project, Favourite, PropertyComparison
from properties.serializers import PropertySerializer, ProjectSerializer
from crm.models import Enquiry, SiteVisit
from crm.serializers import EnquirySerializer, SiteVisitSerializer
from .models import (
    SubscriptionPlan, Payment, Banner, Advertisement,
    Testimonial, CMSPage, SEOMetadata, SiteSetting, Notification, ActivityLog,
)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_home_data(request):
    active_props = Property.objects.select_related('state', 'district', 'city').prefetch_related('images', 'amenities').filter(
        is_deleted=False, approval_status=Property.STATUS_ACTIVE
    )
    featured = active_props.filter(is_featured=True)[:8]
    if not featured:
        featured = active_props[:8]
    recent = active_props.order_by('-created_at')[:8]
    popular_cities = City.objects.select_related('state', 'district').filter(is_popular=True).annotate(
        property_count=Count('properties', filter=Q(properties__approval_status='active', properties__is_deleted=False))
    )
    projects = Project.objects.all()[:6]
    banners = Banner.objects.filter(is_active=True)
    testimonials = Testimonial.objects.filter(is_active=True)

    return Response({
        'featured_properties': PropertySerializer(featured, many=True).data,
        'recent_properties': PropertySerializer(recent, many=True).data,
        'popular_cities': CitySerializer(popular_cities, many=True).data,
        'projects': ProjectSerializer(projects, many=True).data,
        'banners': [
            {
                'id': b.id, 'title': b.title, 'subtitle': b.subtitle,
                'cta_text': b.cta_text, 'cta_link': b.cta_link,
                'image': b.image.url if b.image else b.static_image_path,
            } for b in banners
        ],
        'testimonials': [
            {'id': t.id, 'name': t.name, 'city': t.city, 'rating': t.rating, 'review': t.review}
            for t in testimonials
        ],
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def public_cms_page(request, slug):
    page = CMSPage.objects.filter(slug=slug).first()
    cfg = SiteSetting.objects.first()
    if not page:
        return Response({
            'slug': slug,
            'title': 'About IndiaPropertyHub',
            'body': 'IndiaPropertyHub connects homebuyers, owners, and RERA-registered agents across India.',
            'contact_phone': cfg.support_phone if cfg else '+91 1800-120-4800',
            'contact_email': cfg.support_email if cfg else 'support@indiapropertyhub.in',
            'office_address': cfg.office_address if cfg else 'Gachibowli, Hyderabad - 500032',
        })
    return Response({
        'slug': page.slug,
        'title': page.title,
        'body': page.body,
        'extra': page.extra_json,
        'contact_phone': cfg.support_phone if cfg else '+91 1800-120-4800',
        'contact_email': cfg.support_email if cfg else 'support@indiapropertyhub.in',
        'office_address': cfg.office_address if cfg else 'Gachibowli, Hyderabad - 500032',
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def customer_dashboard(request):
    user = request.user
    fav_qs = Favourite.objects.filter(user=user).select_related('property__city', 'property__state').prefetch_related('property__images')
    enq_count = Enquiry.objects.filter(customer=user).count()
    visit_count = SiteVisit.objects.filter(customer=user).count()
    comp_count = PropertyComparison.objects.filter(user=user).count()
    notifs = Notification.objects.filter(Q(user=user) | Q(user__isnull=True, target_role__in=['all', 'customer']))[:10]

    return Response({
        'kpis': {
            'saved_properties': fav_qs.count(),
            'compared_properties': comp_count,
            'enquiries': enq_count,
            'site_visits': visit_count,
        },
        'recent_saved': PropertySerializer([f.property for f in fav_qs[:4] if not f.property.is_deleted], many=True).data,
        'notifications': [
            {
                'id': n.id, 'title': n.title, 'message': n.message,
                'is_read': n.is_read, 'time': n.created_at.strftime('%d-%m-%Y %H:%M'),
            } for n in notifs
        ],
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_notifications_read(request):
    Notification.objects.filter(Q(user=request.user) | Q(user__isnull=True, target_role__in=['all', request.user.role])).update(is_read=True)
    return Response({'ok': True})


@api_view(['GET'])
@permission_classes([IsAgentOrOwner])
def agent_dashboard(request):
    user = request.user
    my_props = Property.objects.filter(owner=user, is_deleted=False)
    my_enqs = Enquiry.objects.filter(agent=user)
    my_visits = SiteVisit.objects.filter(agent=user)

    monthly_enqs = list(
        my_enqs.annotate(month=TruncMonth('created_at')).values('month').annotate(count=Count('id')).order_by('month')
    )
    return Response({
        'kpis': {
            'total_properties': my_props.count(),
            'active_properties': my_props.filter(approval_status='active').count(),
            'pending_properties': my_props.filter(approval_status='pending').count(),
            'rejected_properties': my_props.filter(approval_status='rejected').count(),
            'total_enquiries': my_enqs.count(),
            'site_visits': my_visits.count(),
        },
        'recent_leads': EnquirySerializer(my_enqs[:5], many=True).data,
        'recent_properties': PropertySerializer(my_props.prefetch_related('images')[:5], many=True).data,
        'monthly_leads': [
            {'month': item['month'].strftime('%b %Y') if item['month'] else '', 'count': item['count']}
            for item in monthly_enqs
        ],
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def list_subscription_plans(request):
    plans = SubscriptionPlan.objects.filter(is_active=True)
    return Response([
        {
            'id': pl.id, 'name': pl.name, 'price': pl.price_inr,
            'duration': pl.duration_label, 'duration_days': pl.duration_days,
            'listings_limit': pl.listings_limit, 'featured_slots': pl.featured_slots,
            'badge': pl.badge, 'features': pl.features_json,
        } for pl in plans
    ])


@api_view(['GET'])
@permission_classes([IsAgentOrOwner])
def agent_payments_list(request):
    pays = Payment.objects.filter(user=request.user)
    return Response([
        {
            'id': p.payment_uid, 'order_id': p.order_id, 'plan': p.plan_name,
            'amount': p.amount_inr, 'method': p.method, 'status': p.status,
            'date': p.created_at.strftime('%d-%m-%Y'),
        } for p in pays
    ])


@api_view(['POST'])
@permission_classes([IsAgentOrOwner])
def create_payment_order(request):
    plan = SubscriptionPlan.objects.filter(id=request.data.get('plan_id'), is_active=True).first()
    if not plan:
        return Response({'detail': 'Subscription plan not found.'}, status=status.HTTP_404_NOT_FOUND)

    order_id = f"order_IPH_{uuid.uuid4().hex[:10]}"
    pay = Payment.objects.create(
        order_id=order_id,
        user=request.user,
        user_name=request.user.full_name,
        plan=plan,
        plan_name=plan.name,
        amount_inr=plan.price_inr,
        method='Razorpay',
        status=Payment.STATUS_PAID if plan.price_inr == 0 else Payment.STATUS_CREATED,
    )
    if plan.price_inr == 0 and hasattr(request.user, 'agent_profile'):
        ap = request.user.agent_profile
        ap.active_plan_name = plan.name
        ap.save(update_fields=['active_plan_name'])

    return Response({
        'payment_uid': pay.payment_uid,
        'order_id': pay.order_id,
        'amount_paise': plan.price_inr * 100,
        'currency': 'INR',
        'razorpay_key_id': settings.RAZORPAY_KEY_ID,
        'status': pay.status,
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAgentOrOwner])
def verify_payment(request):
    order_id = request.data.get('razorpay_order_id', '')
    payment_id = request.data.get('razorpay_payment_id', '')
    signature = request.data.get('razorpay_signature', '')

    pay = Payment.objects.filter(order_id=order_id, user=request.user).first()
    if not pay:
        return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

    secret = settings.RAZORPAY_KEY_SECRET
    if not secret:
        return Response({'detail': 'Razorpay server secret is not configured in .env; cannot verify live payment.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    expected_sig = hmac.new(secret.encode(), f"{order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected_sig, signature):
        pay.status = Payment.STATUS_FAILED
        pay.save(update_fields=['status'])
        return Response({'detail': 'Invalid Razorpay payment signature.'}, status=status.HTTP_400_BAD_REQUEST)

    pay.razorpay_payment_id = payment_id
    pay.razorpay_signature = signature
    pay.status = Payment.STATUS_PAID
    pay.save()
    if hasattr(request.user, 'agent_profile'):
        ap = request.user.agent_profile
        ap.active_plan_name = pay.plan_name
        ap.save(update_fields=['active_plan_name'])
    return Response({'status': 'paid', 'payment_uid': pay.payment_uid})


@api_view(['POST'])
@permission_classes([AllowAny])
def razorpay_webhook(request):
    secret = settings.RAZORPAY_WEBHOOK_SECRET
    sig = request.headers.get('X-Razorpay-Signature', '')
    if not secret:
        return Response({'detail': 'Webhook secret not configured.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    expected = hmac.new(secret.encode(), request.body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, sig):
        return Response({'detail': 'Invalid webhook signature.'}, status=status.HTTP_403_FORBIDDEN)
    return Response({'received': True})


# ---------------- SUPER ADMIN ENDPOINTS (Strictly IsSuperAdmin) ----------------

@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def admin_dashboard(request):
    props = Property.objects.filter(is_deleted=False)
    city_counts = list(props.values('city__name').annotate(count=Count('id')).order_by('-count')[:12])
    cat_counts = list(props.values('category').annotate(count=Count('id')))
    monthly_users = list(User.objects.annotate(month=TruncMonth('created_at')).values('month').annotate(count=Count('id')).order_by('month'))
    monthly_enqs = list(Enquiry.objects.annotate(month=TruncMonth('created_at')).values('month').annotate(count=Count('id')).order_by('month'))
    revenue = Payment.objects.filter(status='paid').aggregate(total=Sum('amount_inr'))['total'] or 0

    return Response({
        'kpis': {
            'total_properties': props.count(),
            'active_properties': props.filter(approval_status='active').count(),
            'pending_approvals': props.filter(approval_status='pending').count(),
            'rejected_properties': props.filter(approval_status='rejected').count(),
            'total_customers': User.objects.filter(role='customer').count(),
            'total_agents': AgentProfile.objects.count(),
            'total_builders': Builder.objects.count(),
            'total_enquiries': Enquiry.objects.count(),
            'site_visits': SiteVisit.objects.count(),
            'revenue_inr': revenue,
        },
        'charts': {
            'properties_by_city': [{'city': c['city__name'] or 'Other', 'count': c['count']} for c in city_counts],
            'category_split': [{'category': c['category'], 'count': c['count']} for c in cat_counts],
            'monthly_registrations': [{'month': m['month'].strftime('%b %Y') if m['month'] else '', 'count': m['count']} for m in monthly_users],
            'monthly_enquiries': [{'month': m['month'].strftime('%b %Y') if m['month'] else '', 'count': m['count']} for m in monthly_enqs],
        },
        'recent_submissions': PropertySerializer(props.select_related('city', 'state').prefetch_related('images')[:8], many=True).data,
        'recent_users': UserSerializer(User.objects.order_by('-created_at')[:6], many=True).data,
    })


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def admin_properties_list(request):
    qs = Property.objects.select_related('state', 'district', 'city', 'owner').prefetch_related('images', 'amenities').filter(is_deleted=False)
    st = request.query_params.get('status')
    if st:
        qs = qs.filter(approval_status=st)
    q = (request.query_params.get('q') or '').strip()
    if q:
        qs = qs.filter(Q(property_uid__icontains=q) | Q(title__icontains=q) | Q(city__name__icontains=q) | Q(locality_name__icontains=q))
    return Response(PropertySerializer(qs, many=True).data)


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def admin_review_property(request, uid):
    prop = Property.objects.filter(property_uid=uid, is_deleted=False).first()
    if not prop:
        return Response({'detail': 'Property not found.'}, status=status.HTTP_404_NOT_FOUND)

    decision = request.data.get('decision')  # approve | reject | feature | unpublish | sold | rented | suspend
    reason = (request.data.get('reason') or '').strip()

    if decision == 'approve':
        prop.approval_status = Property.STATUS_ACTIVE
        prop.is_verified = True
        prop.rejection_reason = ''
    elif decision == 'reject':
        if not reason:
            return Response({'detail': 'Rejection reason is required.'}, status=status.HTTP_400_BAD_REQUEST)
        prop.approval_status = Property.STATUS_REJECTED
        prop.rejection_reason = reason
    elif decision == 'toggle_feature':
        prop.is_featured = not prop.is_featured
    elif decision in ('sold', 'rented', 'suspended', 'pending', 'active'):
        prop.approval_status = decision
    else:
        return Response({'detail': 'Invalid decision action.'}, status=status.HTTP_400_BAD_REQUEST)

    prop.save()
    ActivityLog.objects.create(actor=request.user.full_name, action=f"Admin action '{decision}' on {prop.property_uid}")
    Notification.objects.create(
        user=prop.owner,
        title=f"Property {prop.property_uid} {prop.approval_status.title()}",
        message=reason or f"Your property '{prop.title}' status is now {prop.approval_status}.",
        target_role='agent',
    )
    return Response(PropertySerializer(prop).data)


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def admin_customers_list(request):
    qs = User.objects.filter(role='customer').order_by('-created_at')
    q = (request.query_params.get('q') or '').strip()
    if q:
        qs = qs.filter(Q(full_name__icontains=q) | Q(email__icontains=q) | Q(city__icontains=q) | Q(phone__icontains=q))
    return Response(UserSerializer(qs, many=True).data)


@api_view(['PATCH'])
@permission_classes([IsSuperAdmin])
def admin_toggle_user_status(request, user_id):
    u = User.objects.filter(id=user_id).exclude(role='admin').first()
    if not u:
        return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
    new_status = request.data.get('account_status', 'blocked' if u.account_status == 'active' else 'active')
    u.account_status = new_status
    u.save(update_fields=['account_status'])
    ActivityLog.objects.create(actor=request.user.full_name, action=f"Set user {u.email} status -> {new_status}")
    return Response(UserSerializer(u).data)


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def admin_agents_and_builders(request):
    agents = AgentProfile.objects.select_related('user').all().order_by('-created_at')
    builders = Builder.objects.all().order_by('name')
    return Response({
        'agents': PublicAgentSerializer(agents, many=True).data,
        'builders': BuilderSerializer(builders, many=True).data,
    })


@api_view(['PATCH'])
@permission_classes([IsSuperAdmin])
def admin_verify_agent(request, agent_id):
    ap = AgentProfile.objects.select_related('user').filter(id=agent_id).first()
    if not ap:
        return Response({'detail': 'Agent not found.'}, status=status.HTTP_404_NOT_FOUND)
    ap.verification_status = request.data.get('verification_status', 'verified')
    ap.save(update_fields=['verification_status'])
    ActivityLog.objects.create(actor=request.user.full_name, action=f"Agent {ap.user.full_name} -> {ap.verification_status}")
    return Response(PublicAgentSerializer(ap).data)


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def admin_crm_overview(request):
    return Response({
        'enquiries': EnquirySerializer(Enquiry.objects.all(), many=True).data,
        'site_visits': SiteVisitSerializer(SiteVisit.objects.select_related('property').all(), many=True).data,
    })


@api_view(['GET', 'POST'])
@permission_classes([IsSuperAdmin])
def admin_subscription_plans(request):
    if request.method == 'GET':
        return Response([
            {
                'id': p.id, 'name': p.name, 'price': p.price_inr,
                'duration': p.duration_label, 'listings_limit': p.listings_limit,
                'featured_slots': p.featured_slots, 'badge': p.badge,
            } for p in SubscriptionPlan.objects.all()
        ])
    pl = SubscriptionPlan.objects.create(
        name=request.data['name'],
        price_inr=int(request.data.get('price', 0)),
        duration_label=request.data.get('duration', '90 Days'),
        listings_limit=int(request.data.get('listings_limit', 10)),
        featured_slots=int(request.data.get('featured_slots', 2)),
        badge=request.data.get('badge', 'Custom'),
        features_json=request.data.get('features', ['Custom Admin Plan']),
    )
    return Response({'id': pl.id, 'name': pl.name}, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def admin_payments_list(request):
    return Response([
        {
            'id': p.payment_uid, 'order_id': p.order_id, 'user': p.user_name,
            'plan': p.plan_name, 'amount': p.amount_inr, 'method': p.method,
            'status': p.status, 'date': p.created_at.strftime('%d-%m-%Y'),
        } for p in Payment.objects.all()
    ])


@api_view(['POST'])
@permission_classes([IsSuperAdmin])
def admin_refund_payment(request, uid):
    pay = Payment.objects.filter(payment_uid=uid).first()
    if not pay:
        return Response({'detail': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)
    pay.status = Payment.STATUS_REFUNDED
    pay.save(update_fields=['status'])
    ActivityLog.objects.create(actor=request.user.full_name, action=f"Marked payment {uid} refunded")
    return Response({'id': pay.payment_uid, 'status': pay.status})


@api_view(['GET', 'POST', 'PATCH'])
@permission_classes([IsSuperAdmin])
def admin_banners_marketing(request):
    if request.method == 'GET':
        return Response({
            'banners': [
                {'id': b.id, 'title': b.title, 'subtitle': b.subtitle, 'cta_text': b.cta_text, 'cta_link': b.cta_link, 'display_order': b.display_order, 'active': b.is_active}
                for b in Banner.objects.all()
            ],
            'ads': [
                {'id': a.id, 'title': a.title, 'placement': a.placement, 'client': a.client_name, 'clicks': a.clicks, 'status': a.status}
                for a in Advertisement.objects.all()
            ],
            'testimonials': [
                {'id': t.id, 'name': t.name, 'city': t.city, 'rating': t.rating, 'review': t.review}
                for t in Testimonial.objects.all()
            ],
        })
    if request.method == 'POST':
        b = Banner.objects.create(
            title=request.data.get('title', 'New Banner'),
            subtitle=request.data.get('subtitle', ''),
            cta_text=request.data.get('cta_text', 'Explore'),
            cta_link=request.data.get('cta_link', 'property-listing.html'),
            display_order=int(request.data.get('display_order', 0)),
        )
        return Response({'id': b.id, 'title': b.title}, status=status.HTTP_201_CREATED)

    b = Banner.objects.filter(id=request.data.get('id')).first()
    if not b:
        return Response({'detail': 'Banner not found.'}, status=status.HTTP_404_NOT_FOUND)
    if 'active' in request.data:
        b.is_active = bool(request.data['active'])
    if 'display_order' in request.data:
        b.display_order = int(request.data['display_order'])
    b.save()
    return Response({'id': b.id, 'active': b.is_active})


@api_view(['GET', 'PUT'])
@permission_classes([IsSuperAdmin])
def admin_settings_cms_seo(request):
    cfg, _ = SiteSetting.objects.get_or_create(id=1)
    seo, _ = SEOMetadata.objects.get_or_create(id=1)
    about, _ = CMSPage.objects.get_or_create(slug='about', defaults={'title': 'About IndiaPropertyHub', 'body': ''})

    if request.method == 'GET':
        return Response({
            'settings': {
                'site_name': cfg.site_name, 'tagline': cfg.tagline,
                'support_phone': cfg.support_phone, 'support_email': cfg.support_email,
                'office_address': cfg.office_address, 'auto_approve_listings': cfg.auto_approve_listings,
            },
            'cms': {'about_title': about.title, 'about_body': about.body, 'office_address': cfg.office_address},
            'seo': {'site_title': seo.site_title, 'meta_description': seo.meta_description, 'robots_txt': seo.robots_txt},
            'logs': [{'actor': l.actor, 'action': l.action, 'time': l.created_at.strftime('%d-%m-%Y %H:%M')} for l in ActivityLog.objects.all()[:50]],
            'notifications': [{'title': n.title, 'message': n.message, 'time': n.created_at.strftime('%d-%m-%Y %H:%M')} for n in Notification.objects.all()[:20]],
        })

    section = request.data.get('section', 'settings')
    if section == 'settings':
        for f in ('site_name', 'tagline', 'support_phone', 'support_email', 'office_address'):
            if f in request.data:
                setattr(cfg, f, request.data[f])
        if 'auto_approve_listings' in request.data:
            cfg.auto_approve_listings = bool(request.data['auto_approve_listings'])
        cfg.save()
    elif section == 'cms':
        if 'about_title' in request.data:
            about.title = request.data['about_title']
        if 'about_body' in request.data:
            about.body = request.data['about_body']
        about.save()
        if 'office_address' in request.data:
            cfg.office_address = request.data['office_address']
            cfg.save()
    elif section == 'seo':
        for f in ('site_title', 'meta_description', 'robots_txt'):
            if f in request.data:
                setattr(seo, f, request.data[f])
        seo.save()

    ActivityLog.objects.create(actor=request.user.full_name, action=f"Updated {section}")
    return Response({'ok': True})


@api_view(['GET'])
@permission_classes([IsSuperAdmin])
def admin_export_report(request, report_type):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = f'attachment; filename="indiapropertyhub-{report_type}.csv"'
    writer = csv.writer(response)

    if report_type == 'properties':
        writer.writerow(['Property UID', 'Title', 'Category', 'Type', 'City', 'State', 'Price INR', 'Status', 'Created'])
        for p in Property.objects.select_related('city', 'state').filter(is_deleted=False):
            writer.writerow([p.property_uid, p.title, p.category, p.property_type, p.city.name if p.city else '', p.state.name if p.state else '', p.expected_price or p.rent_amount, p.approval_status, p.created_at.strftime('%d-%m-%Y')])
    elif report_type == 'customers':
        writer.writerow(['ID', 'Name', 'Email', 'Phone', 'City', 'Status', 'Joined'])
        for u in User.objects.filter(role='customer'):
            writer.writerow([u.id, u.full_name, u.email, u.phone, u.city, u.account_status, u.created_at.strftime('%d-%m-%Y')])
    elif report_type == 'agents':
        writer.writerow(['ID', 'Name', 'Business', 'City', 'RERA', 'Status'])
        for a in AgentProfile.objects.select_related('user'):
            writer.writerow([a.id, a.user.full_name, a.business_name, a.user.city, a.rera_number, a.verification_status])
    elif report_type == 'enquiries':
        writer.writerow(['UID', 'Customer', 'Phone', 'Property', 'City', 'Status', 'Date'])
        for e in Enquiry.objects.all():
            writer.writerow([e.enquiry_uid, e.customer_name, e.customer_phone, e.property_title, e.city_name, e.status, e.created_at.strftime('%d-%m-%Y')])
    elif report_type == 'payments':
        writer.writerow(['UID', 'Order ID', 'User', 'Plan', 'Amount INR', 'Method', 'Status', 'Date'])
        for py in Payment.objects.all():
            writer.writerow([py.payment_uid, py.order_id, py.user_name, py.plan_name, py.amount_inr, py.method, py.status, py.created_at.strftime('%d-%m-%Y')])
    else:
        return Response({'detail': 'Unknown report type.'}, status=status.HTTP_404_NOT_FOUND)

    return response
