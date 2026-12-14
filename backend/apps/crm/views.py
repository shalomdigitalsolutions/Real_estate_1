from datetime import timedelta
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsAgentOrOwner, is_super_admin
from properties.models import Property
from platform_admin.models import Notification, ActivityLog
from .models import Enquiry, EnquiryNote, SiteVisit
from .serializers import EnquirySerializer, SiteVisitSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def create_enquiry(request):
    serializer = EnquirySerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    prop_uid = request.data.get('property_id', '')
    prop = Property.objects.filter(property_uid=prop_uid, is_deleted=False).first() if prop_uid and prop_uid != 'GENERAL' else None

    # Duplicate submission guard (within last 2 minutes for same email + property)
    cutoff = timezone.now() - timedelta(minutes=2)
    dup = Enquiry.objects.filter(
        property=prop,
        customer_email__iexact=serializer.validated_data['customer_email'],
        created_at__gte=cutoff,
    ).exists()
    if dup:
        return Response({'detail': 'You already submitted an enquiry for this property just now.'}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    enq = serializer.save(
        property=prop,
        property_title=prop.title if prop else request.data.get('property_title', 'General Enquiry'),
        city_name=prop.city.name if (prop and prop.city) else request.data.get('city_name', 'India'),
        customer=request.user if request.user.is_authenticated else None,
        agent=prop.owner if prop else None,
    )
    Notification.objects.create(
        user=prop.owner if prop else None,
        title='New Property Enquiry',
        message=f"{enq.customer_name} enquired about {enq.property_title} ({enq.enquiry_uid}).",
        target_role='agent',
    )
    return Response(EnquirySerializer(enq).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def customer_enquiries(request):
    qs = Enquiry.objects.select_related('property').filter(customer=request.user)
    return Response(EnquirySerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([IsAgentOrOwner])
def agent_enquiries(request):
    qs = Enquiry.objects.select_related('property').filter(agent=request.user)
    return Response(EnquirySerializer(qs, many=True).data)


@api_view(['PATCH'])
@permission_classes([IsAgentOrOwner])
def update_enquiry(request, uid):
    enq = Enquiry.objects.filter(enquiry_uid=uid).first()
    if not enq:
        return Response({'detail': 'Enquiry not found.'}, status=status.HTTP_404_NOT_FOUND)
    if enq.agent_id != request.user.id and not is_super_admin(request.user):
        return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    if 'status' in request.data:
        enq.status = request.data['status']
    if 'internal_note' in request.data:
        enq.internal_note = request.data['internal_note']
        EnquiryNote.objects.create(enquiry=enq, author=request.user, note=request.data['internal_note'])
    enq.save()
    ActivityLog.objects.create(actor=request.user.full_name, action=f"Updated enquiry {enq.enquiry_uid} -> {enq.status}")
    return Response(EnquirySerializer(enq).data)


@api_view(['POST'])
@permission_classes([AllowAny])
def create_site_visit(request):
    prop_uid = request.data.get('property_id')
    prop = Property.objects.filter(property_uid=prop_uid, is_deleted=False, approval_status='active').first()
    if not prop:
        return Response({'detail': 'Valid active property is required.'}, status=status.HTTP_404_NOT_FOUND)

    serializer = SiteVisitSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    visit = serializer.save(
        property=prop,
        customer=request.user if request.user.is_authenticated else None,
        agent=prop.owner,
    )
    Notification.objects.create(
        user=prop.owner,
        title='Site Visit Requested',
        message=f"{visit.customer_name} requested a tour for {prop.title} on {visit.visit_date} ({visit.time_slot}).",
        target_role='agent',
    )
    return Response(SiteVisitSerializer(visit).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def customer_site_visits(request):
    qs = SiteVisit.objects.select_related('property').filter(customer=request.user)
    return Response(SiteVisitSerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([IsAgentOrOwner])
def agent_site_visits(request):
    qs = SiteVisit.objects.select_related('property').filter(agent=request.user)
    return Response(SiteVisitSerializer(qs, many=True).data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_site_visit(request, uid):
    visit = SiteVisit.objects.select_related('property').filter(visit_uid=uid).first()
    if not visit:
        return Response({'detail': 'Site visit not found.'}, status=status.HTTP_404_NOT_FOUND)

    is_customer = visit.customer_id == request.user.id
    is_agent_owner = visit.agent_id == request.user.id
    if not (is_customer or is_agent_owner or is_super_admin(request.user)):
        return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    new_status = request.data.get('status')
    if is_customer and not (is_agent_owner or is_super_admin(request.user)):
        if new_status not in ('cancelled', 'rescheduled'):
            return Response({'detail': 'Customers can only cancel or request reschedule.'}, status=status.HTTP_403_FORBIDDEN)

    if new_status:
        visit.status = new_status
    if 'visit_date' in request.data:
        visit.visit_date = request.data['visit_date']
    if 'time_slot' in request.data:
        visit.time_slot = request.data['time_slot']
    visit.save()
    return Response(SiteVisitSerializer(visit).data)
