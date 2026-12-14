from rest_framework import serializers
from .models import State, District, City, Locality


class StateSerializer(serializers.ModelSerializer):
    class Meta:
        model = State
        fields = ['id', 'name', 'location_type', 'code']


class DistrictSerializer(serializers.ModelSerializer):
    state_name = serializers.CharField(source='state.name', read_only=True)

    class Meta:
        model = District
        fields = ['id', 'state', 'state_name', 'name']


class CitySerializer(serializers.ModelSerializer):
    state_name = serializers.CharField(source='state.name', read_only=True)
    district_name = serializers.CharField(source='district.name', read_only=True)
    property_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = City
        fields = ['id', 'state', 'state_name', 'district', 'district_name', 'name', 'is_popular', 'tagline', 'image_path', 'property_count']


class LocalitySerializer(serializers.ModelSerializer):
    city_name = serializers.CharField(source='city.name', read_only=True)

    class Meta:
        model = Locality
        fields = ['id', 'city', 'city_name', 'name', 'pin_code']
