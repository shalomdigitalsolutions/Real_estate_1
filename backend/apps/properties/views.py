import os
from django.db.models import Q
from django.http import FileResponse
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsAgentOrOwner, is_super_admin
from platform_admin.models import SiteSetting, ActivityLog, Notification
from .models import Property, PropertyImage, PropertyDocument, Project, Favourite, PropertyComparison
from .serializers import (
    PropertySerializer,
    PropertyWriteSerializer,
    PropertyImageSerializer,
    ProjectSerializer,
    optimize_uploaded_image,
    MAX_DOC_BYTES,
)


class PropertyPagination(PageNumberPagination):
    page_size = 8
    page_size_query_param = 'page_size'
    max_page_size = 50


def _get_property_by_uid_or_slug(identifier):
    return Property.objects.select_related('state', 'district', 'city', 'owner').prefetch_related('images', 'amenities').filter(
        Q(property_uid=identifier) | Q(slug=identifier),
        is_deleted=False,
    ).first()


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def properties_collection(request):
    if request.method == 'GET':
        qs = Property.objects.select_related('state', 'district', 'city', 'owner').prefetch_related('images', 'amenities').filter(
            is_deleted=False,
            approval_status=Property.STATUS_ACTIVE,
        )
        p = request.query_params
        if p.get('q'):
            q = p['q'].strip()
            qs = qs.filter(
                Q(title__icontains=q) | Q(locality_name__icontains=q) |
                Q(city__name__icontains=q) | Q(state__name__icontains=q) |
                Q(pin_code__icontains=q) | Q(property_type__icontains=q)
            )
        if p.get('state'):
            qs = qs.filter(Q(state__name__iexact=p['state']) | Q(state_id=p['state']) if p['state'].isdigit() else Q(state__name__iexact=p['state']))
        if p.get('district'):
            qs = qs.filter(district__name__iexact=p['district'])
        if p.get('city'):
            qs = qs.filter(city__name__iexact=p['city'])
        if p.get('locality'):
            qs = qs.filter(locality_name__icontains=p['locality'])
        if p.get('pin'):
            qs = qs.filter(pin_code__startswith=p['pin'].strip())
        if p.get('category'):
            cat = p['category'].strip()
            if cat == 'Lease':
                qs = qs.filter(category__in=['Rent', 'Commercial'])
            else:
                qs = qs.filter(category__iexact=cat)
        if p.get('type'):
            qs = qs.filter(property_type__iexact=p['type'])
        if p.get('minPrice') and p['minPrice'].isdigit():
            val = int(p['minPrice'])
            qs = qs.filter(Q(expected_price__gte=val) | Q(rent_amount__gte=val))
        if p.get('maxPrice') and p['maxPrice'].isdigit():
            val = int(p['maxPrice'])
            qs = qs.filter(Q(price_type='sale', expected_price__lte=val) | Q(price_type='rent', rent_amount__lte=val))
        if p.get('bhk'):
            if p['bhk'] == '4+':
                qs = qs.filter(bhk__gte=4)
            elif p['bhk'].isdigit():
                qs = qs.filter(bhk=int(p['bhk']))
        if p.get('bathrooms') and p['bathrooms'].isdigit():
            qs = qs.filter(bathrooms__gte=int(p['bathrooms']))
        if p.get('minArea') and p['minArea'].isdigit():
            qs = qs.filter(builtup_area__gte=int(p['minArea']))
        if p.get('furnishing'):
            qs = qs.filter(furnishing__iexact=p['furnishing'])
        if p.get('possession'):
            qs = qs.filter(possession_status__iexact=p['possession'])
        if p.get('parking'):
            qs = qs.filter(parking__icontains=p['parking'])
        if p.get('posted_by'):
            qs = qs.filter(posted_by__iexact=p['posted_by'])
        if p.get('verified') == 'true':
            qs = qs.filter(is_verified=True)
        if p.get('featured') == 'true':
            qs = qs.filter(is_featured=True)
        if p.get('amenities'):
            for am in [a.strip() for a in p['amenities'].split(',') if a.strip()]:
                qs = qs.filter(amenities__name__icontains=am)
            qs = qs.distinct()

        sort = p.get('sort', 'featured')
        if sort == 'price_asc':
            qs = qs.order_by('expected_price', 'rent_amount')
        elif sort == 'price_desc':
            qs = qs.order_by('-expected_price', '-rent_amount')
        elif sort == 'newest':
            qs = qs.order_by('-created_at')
        elif sort == 'area_asc':
            qs = qs.order_by('builtup_area')
        else:
            qs = qs.order_by('-is_featured', '-created_at')

        paginator = PropertyPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(PropertySerializer(page, many=True).data)

    # POST -> Authenticated Agent / Owner / Admin only
    if not request.user.is_authenticated or request.user.role not in ('agent', 'admin'):
        return Response({'detail': 'Only registered Owners, Agents, or Admins can submit properties.'}, status=status.HTTP_403_FORBIDDEN)

    serializer = PropertyWriteSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    site_cfg = SiteSetting.objects.first()
    auto_approve = bool(site_cfg and site_cfg.auto_approve_listings) or is_super_admin(request.user)
    initial_status = Property.STATUS_ACTIVE if auto_approve else Property.STATUS_PENDING

    prop = serializer.save(
        owner=request.user,
        agent_profile=getattr(request.user, 'agent_profile', None),
        approval_status=initial_status,
        is_verified=is_super_admin(request.user),
        contact_name=request.data.get('contact_name') or request.user.full_name,
        contact_phone=request.data.get('contact_phone') or request.user.phone,
    )
    ActivityLog.objects.create(actor=request.user.full_name, action=f"Submitted property {prop.property_uid} [{prop.approval_status}]")
    Notification.objects.create(
        title='New Property Submitted',
        message=f"{prop.title} ({prop.property_uid}) queued with status: {prop.approval_status}.",
        target_role='admin',
    )
    return Response(PropertySerializer(prop).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([AllowAny])
def property_detail_view(request, uid_or_slug):
    prop = _get_property_by_uid_or_slug(uid_or_slug)
    if not prop:
        return Response({'detail': 'Property not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        is_owner_or_admin = request.user.is_authenticated and (prop.owner_id == request.user.id or is_super_admin(request.user))
        if prop.approval_status != Property.STATUS_ACTIVE and not is_owner_or_admin:
            return Response({'detail': 'Property is not published.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(PropertySerializer(prop).data)

    if not request.user.is_authenticated:
        return Response({'detail': 'Authentication required.'}, status=status.HTTP_401_UNAUTHORIZED)
    if prop.owner_id != request.user.id and not is_super_admin(request.user):
        return Response({'detail': 'You can only modify your own listings.'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PATCH':
        serializer = PropertyWriteSerializer(prop, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        prop = serializer.save()
        if 'approval_status' in request.data:
            req_st = request.data['approval_status']
            if req_st in ('sold', 'rented') or is_super_admin(request.user):
                prop.approval_status = req_st
                prop.save(update_fields=['approval_status'])
        ActivityLog.objects.create(actor=request.user.full_name, action=f"Updated property {prop.property_uid}")
        return Response(PropertySerializer(prop).data)

    # Soft delete
    prop.is_deleted = True
    prop.save(update_fields=['is_deleted'])
    ActivityLog.objects.create(actor=request.user.full_name, action=f"Soft-deleted property {prop.property_uid}")
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAgentOrOwner])
@parser_classes([MultiPartParser, FormParser])
def upload_property_images(request, uid):
    prop = _get_property_by_uid_or_slug(uid)
    if not prop:
        return Response({'detail': 'Property not found.'}, status=status.HTTP_404_NOT_FOUND)
    if prop.owner_id != request.user.id and not is_super_admin(request.user):
        return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    files = request.FILES.getlist('images')
    if not files:
        return Response({'detail': 'No image files uploaded.'}, status=status.HTTP_400_BAD_REQUEST)

    has_primary = prop.images.filter(is_primary=True).exists()
    created = []
    start_order = prop.images.count()
    for idx, f in enumerate(files):
        opt = optimize_uploaded_image(f)
        img_obj = PropertyImage.objects.create(
            property=prop,
            image=opt,
            is_primary=(not has_primary and idx == 0),
            display_order=start_order + idx,
        )
        created.append(PropertyImageSerializer(img_obj).data)
    return Response({'uploaded': created}, status=status.HTTP_201_CREATED)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAgentOrOwner])
def manage_property_image(request, uid, image_id):
    prop = _get_property_by_uid_or_slug(uid)
    if not prop or (prop.owner_id != request.user.id and not is_super_admin(request.user)):
        return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    img = prop.images.filter(id=image_id).first()
    if not img:
        return Response({'detail': 'Image not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        img.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    if request.data.get('is_primary'):
        prop.images.update(is_primary=False)
        img.is_primary = True
    if 'display_order' in request.data:
        img.display_order = int(request.data['display_order'])
    img.save()
    return Response(PropertyImageSerializer(img).data)


@api_view(['POST'])
@permission_classes([IsAgentOrOwner])
@parser_classes([MultiPartParser, FormParser])
def upload_property_document(request, uid):
    prop = _get_property_by_uid_or_slug(uid)
    if not prop or (prop.owner_id != request.user.id and not is_super_admin(request.user)):
        return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    doc_file = request.FILES.get('document')
    if not doc_file:
        return Response({'detail': 'Document file is required.'}, status=status.HTTP_400_BAD_REQUEST)
    if doc_file.size > MAX_DOC_BYTES:
        return Response({'detail': 'Document must be under 10 MB.'}, status=status.HTTP_400_BAD_REQUEST)
    ext = os.path.splitext(doc_file.name)[1].lower()
    if ext not in ('.pdf', '.jpg', '.jpeg', '.png'):
        return Response({'detail': 'Allowed document formats: PDF, JPG, PNG.'}, status=status.HTTP_400_BAD_REQUEST)
    doc = PropertyDocument.objects.create(
        property=prop,
        document=doc_file,
        doc_type=request.data.get('doc_type', 'Ownership Document'),
        uploaded_by=request.user,
    )
    return Response({'id': doc.id, 'doc_type': doc.doc_type}, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def download_private_document(request, uid, doc_id):
    prop = _get_property_by_uid_or_slug(uid)
    if not prop or (prop.owner_id != request.user.id and not is_super_admin(request.user)):
        return Response({'detail': 'Unauthorized document access.'}, status=status.HTTP_403_FORBIDDEN)
    doc = prop.documents.filter(id=doc_id).first()
    if not doc:
        return Response({'detail': 'Document not found.'}, status=status.HTTP_404_NOT_FOUND)
    return FileResponse(doc.document.open('rb'), as_attachment=True, filename=os.path.basename(doc.document.name))


@api_view(['GET'])
@permission_classes([AllowAny])
def projects_list(request):
    return Response(ProjectSerializer(Project.objects.all(), many=True).data)


@api_view(['GET'])
@permission_classes([IsAgentOrOwner])
def agent_properties_list(request):
    qs = Property.objects.select_related('state', 'district', 'city').prefetch_related('images', 'amenities').filter(
        owner=request.user,
        is_deleted=False,
    )
    return Response(PropertySerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def favourites_list(request):
    favs = Favourite.objects.filter(user=request.user).select_related('property__city', 'property__state').prefetch_related('property__images')
    props = [f.property for f in favs if not f.property.is_deleted]
    return Response(PropertySerializer(props, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_favourite(request):
    uid = request.data.get('property_id')
    prop = _get_property_by_uid_or_slug(uid)
    if not prop:
        return Response({'detail': 'Property not found.'}, status=status.HTTP_404_NOT_FOUND)
    existing = Favourite.objects.filter(user=request.user, property=prop).first()
    if existing:
        existing.delete()
        return Response({'saved': False, 'count': Favourite.objects.filter(user=request.user).count()})
    Favourite.objects.create(user=request.user, property=prop)
    return Response({'saved': True, 'count': Favourite.objects.filter(user=request.user).count()})


def _comparison_qs(request):
    if request.user.is_authenticated:
        return PropertyComparison.objects.filter(user=request.user)
    if not request.session.session_key:
        request.session.create()
    return PropertyComparison.objects.filter(session_key=request.session.session_key)


@api_view(['GET'])
@permission_classes([AllowAny])
def comparisons_list(request):
    items = _comparison_qs(request).select_related('property__city', 'property__state').prefetch_related('property__images', 'property__amenities')
    props = [c.property for c in items if not c.property.is_deleted]
    return Response(PropertySerializer(props, many=True).data)


@api_view(['POST'])
@permission_classes([AllowAny])
def toggle_comparison(request):
    uid = request.data.get('property_id')
    prop = _get_property_by_uid_or_slug(uid)
    if not prop:
        return Response({'detail': 'Property not found.'}, status=status.HTTP_404_NOT_FOUND)
    qs = _comparison_qs(request)
    existing = qs.filter(property=prop).first()
    if existing:
        existing.delete()
        return Response({'added': False, 'count': qs.count()})
    if qs.count() >= 4:
        return Response({'detail': 'Maximum 4 properties can be compared.', 'limit_reached': True}, status=status.HTTP_400_BAD_REQUEST)
    PropertyComparison.objects.create(
        user=request.user if request.user.is_authenticated else None,
        session_key='' if request.user.is_authenticated else request.session.session_key,
        property=prop,
    )
    return Response({'added': True, 'count': qs.count()})


@api_view(['DELETE'])
@permission_classes([AllowAny])
def clear_comparisons(request):
    _comparison_qs(request).delete()
    return Response({'cleared': True, 'count': 0})
