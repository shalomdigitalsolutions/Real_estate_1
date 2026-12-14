from django.db.models import Count, Q
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status

from accounts.permissions import IsSuperAdmin
from .models import State, District, City, Locality
from .serializers import StateSerializer, DistrictSerializer, CitySerializer, LocalitySerializer


@api_view(['GET'])
@permission_classes([AllowAny])
def list_states(request):
    qs = State.objects.all()
    return Response(StateSerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def list_districts(request):
    qs = District.objects.select_related('state').all()
    state_id = request.query_params.get('state_id')
    state_name = request.query_params.get('state')
    if state_id:
        qs = qs.filter(state_id=state_id)
    elif state_name:
        qs = qs.filter(state__name__iexact=state_name)
    return Response(DistrictSerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def list_cities(request):
    qs = City.objects.select_related('state', 'district').annotate(
        property_count=Count('properties', filter=Q(properties__approval_status='active', properties__is_deleted=False))
    )
    if request.query_params.get('popular') == 'true':
        qs = qs.filter(is_popular=True)
    if request.query_params.get('state_id'):
        qs = qs.filter(state_id=request.query_params['state_id'])
    if request.query_params.get('state'):
        qs = qs.filter(state__name__iexact=request.query_params['state'])
    if request.query_params.get('district_id'):
        qs = qs.filter(district_id=request.query_params['district_id'])
    if request.query_params.get('district'):
        qs = qs.filter(district__name__iexact=request.query_params['district'])
    return Response(CitySerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def list_localities(request):
    qs = Locality.objects.select_related('city').all()
    if request.query_params.get('city_id'):
        qs = qs.filter(city_id=request.query_params['city_id'])
    if request.query_params.get('city'):
        qs = qs.filter(city__name__iexact=request.query_params['city'])
    if request.query_params.get('pin'):
        qs = qs.filter(pin_code__startswith=request.query_params['pin'])
    return Response(LocalitySerializer(qs, many=True).data)


@api_view(['GET', 'POST'])
@permission_classes([IsSuperAdmin])
def admin_locations_view(request):
    if request.method == 'GET':
        rows = []
        locs = Locality.objects.select_related('city__district__state').all()
        q = (request.query_params.get('q') or '').strip().lower()
        for l in locs:
            st = l.city.state
            dist = l.city.district
            if q and q not in f"{st.name} {dist.name} {l.city.name} {l.name} {l.pin_code}".lower():
                continue
            rows.append({
                'id': l.id,
                'state_id': st.id,
                'state': st.name,
                'type': st.location_type,
                'district': dist.name,
                'city': l.city.name,
                'locality': l.name,
                'pin_code': l.pin_code,
            })
        return Response(rows)

    state_id = request.data.get('state_id')
    state_name = (request.data.get('state') or '').strip()
    district_name = (request.data.get('district') or '').strip()
    city_name = (request.data.get('city') or '').strip()
    locality_name = (request.data.get('locality') or '').strip()
    pin_code = (request.data.get('pin_code') or '').strip()

    if not all([district_name, city_name, locality_name, pin_code]):
        return Response({'detail': 'District, city, locality and 6-digit PIN code are required.'}, status=status.HTTP_400_BAD_REQUEST)

    state = State.objects.filter(id=state_id).first() if state_id else State.objects.filter(name__iexact=state_name).first()
    if not state:
        return Response({'detail': 'Valid State/UT is required.'}, status=status.HTTP_404_NOT_FOUND)

    district, _ = District.objects.get_or_create(state=state, name=district_name)
    city, _ = City.objects.get_or_create(district=district, name=city_name, defaults={'state': state})
    locality, created = Locality.objects.get_or_create(city=city, name=locality_name, pin_code=pin_code)
    return Response({
        'id': locality.id,
        'created': created,
        'state': state.name,
        'district': district.name,
        'city': city.name,
        'locality': locality.name,
        'pin_code': locality.pin_code,
    }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
