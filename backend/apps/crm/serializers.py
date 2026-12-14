from rest_framework import serializers
from accounts.models import validate_indian_phone
from .models import Enquiry, SiteVisit


class EnquirySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='enquiry_uid', read_only=True)
    property_uid = serializers.CharField(source='property.property_uid', read_only=True, default='GENERAL')
    date = serializers.SerializerMethodField()

    class Meta:
        model = Enquiry
        fields = [
            'id', 'enquiry_uid', 'property_uid', 'property_title', 'city_name',
            'customer_name', 'customer_email', 'customer_phone', 'message',
            'status', 'internal_note', 'date', 'created_at',
        ]
        read_only_fields = ['id', 'enquiry_uid', 'status', 'internal_note', 'created_at']

    def get_date(self, obj):
        return obj.created_at.strftime('%d-%m-%Y')

    def validate_customer_phone(self, value):
        validate_indian_phone(value)
        return value


class SiteVisitSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='visit_uid', read_only=True)
    property_uid = serializers.CharField(source='property.property_uid', read_only=True)
    property_title = serializers.CharField(source='property.title', read_only=True)

    class Meta:
        model = SiteVisit
        fields = [
            'id', 'visit_uid', 'property_uid', 'property_title',
            'customer_name', 'customer_phone', 'visit_date', 'time_slot',
            'notes', 'status', 'created_at',
        ]
        read_only_fields = ['id', 'visit_uid', 'status', 'created_at']

    def validate_customer_phone(self, value):
        validate_indian_phone(value)
        return value
