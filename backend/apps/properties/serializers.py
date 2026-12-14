from io import BytesIO
from PIL import Image
from django.core.files.uploadedfile import InMemoryUploadedFile
from rest_framework import serializers
from .models import Property, PropertyImage, PropertyDocument, Amenity, Project


ALLOWED_IMAGE_TYPES = {'image/jpeg', 'image/jpg', 'image/png', 'image/webp'}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_DOC_BYTES = 10 * 1024 * 1024   # 10 MB


def optimize_uploaded_image(uploaded_file):
    if uploaded_file.content_type not in ALLOWED_IMAGE_TYPES:
        raise serializers.ValidationError('Only JPG, JPEG, PNG, and WebP images are allowed.')
    if uploaded_file.size > MAX_IMAGE_BYTES:
        raise serializers.ValidationError('Image file size must be under 5 MB.')

    img = Image.open(uploaded_file)
    if img.mode in ('RGBA', 'P'):
        img = img.convert('RGB')
    img.thumbnail((1600, 1200))
    buf = BytesIO()
    img.save(buf, format='JPEG', quality=84, optimize=True)
    buf.seek(0)
    name = uploaded_file.name.rsplit('.', 1)[0] + '.jpg'
    return InMemoryUploadedFile(buf, 'ImageField', name, 'image/jpeg', buf.getbuffer().nbytes, None)


class PropertyImageSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = PropertyImage
        fields = ['id', 'url', 'is_primary', 'display_order']

    def get_url(self, obj):
        if obj.image:
            return obj.image.url
        return obj.static_path


class PropertySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='property_uid', read_only=True)
    state_name = serializers.CharField(source='state.name', read_only=True, default='')
    district_name = serializers.CharField(source='district.name', read_only=True, default='')
    city_name = serializers.CharField(source='city.name', read_only=True, default='')
    images = serializers.SerializerMethodField()
    image_items = PropertyImageSerializer(source='images', many=True, read_only=True)
    amenities_list = serializers.SerializerMethodField()
    price = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = [
            'id', 'property_uid', 'slug', 'title', 'description', 'category', 'property_type',
            'state', 'state_name', 'district', 'district_name', 'city', 'city_name',
            'locality_name', 'pin_code', 'full_address', 'latitude', 'longitude',
            'expected_price', 'rent_amount', 'price', 'price_type', 'maintenance_charges',
            'security_deposit', 'is_negotiable', 'bhk', 'bathrooms', 'balconies',
            'builtup_area', 'carpet_area', 'plot_area', 'area_unit', 'furnishing',
            'floor_number', 'total_floors', 'parking', 'property_age', 'possession_status',
            'posted_by', 'contact_name', 'contact_phone', 'rera_id',
            'amenities_list', 'images', 'image_items',
            'approval_status', 'rejection_reason', 'is_featured', 'is_verified',
            'is_sample_demo', 'expiry_date', 'created_at', 'updated_at',
        ]

    def get_price(self, obj):
        return obj.rent_amount if obj.price_type == 'rent' and obj.rent_amount else obj.expected_price

    def get_amenities_list(self, obj):
        return list(obj.amenities.values_list('name', flat=True))

    def get_images(self, obj):
        urls = []
        for im in obj.images.all():
            urls.append(im.image.url if im.image else im.static_path)
        return urls or ['assets/images/icons/fallback-property.svg']


class PropertyWriteSerializer(serializers.ModelSerializer):
    amenities = serializers.ListField(child=serializers.CharField(), required=False, write_only=True)
    static_image_path = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = Property
        fields = [
            'title', 'description', 'category', 'property_type',
            'state', 'district', 'city', 'locality', 'locality_name', 'pin_code', 'full_address',
            'latitude', 'longitude', 'expected_price', 'rent_amount', 'price_type',
            'maintenance_charges', 'security_deposit', 'is_negotiable',
            'bhk', 'bathrooms', 'balconies', 'builtup_area', 'carpet_area', 'plot_area',
            'area_unit', 'furnishing', 'floor_number', 'total_floors', 'parking',
            'property_age', 'possession_status', 'posted_by', 'contact_name',
            'contact_phone', 'rera_id', 'amenities', 'static_image_path',
        ]

    def create(self, validated_data):
        amenities_names = validated_data.pop('amenities', [])
        static_img = validated_data.pop('static_image_path', '')
        prop = Property.objects.create(**validated_data)
        if amenities_names:
            objs = [Amenity.objects.get_or_create(name=a.strip())[0] for a in amenities_names if a.strip()]
            prop.amenities.set(objs)
        if static_img:
            PropertyImage.objects.create(property=prop, static_path=static_img, is_primary=True, display_order=0)
        return prop

    def update(self, instance, validated_data):
        amenities_names = validated_data.pop('amenities', None)
        validated_data.pop('static_image_path', None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()
        if amenities_names is not None:
            objs = [Amenity.objects.get_or_create(name=a.strip())[0] for a in amenities_names if a.strip()]
            instance.amenities.set(objs)
        return instance


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = [
            'id', 'project_uid', 'name', 'builder_name', 'city_name',
            'location_text', 'price_range', 'configuration', 'possession',
            'rera_id', 'image_path',
        ]
