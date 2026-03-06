from rest_framework import serializers
from .models import Report

class ReportSerializer(serializers.ModelSerializer):
    created_by_name  = serializers.SerializerMethodField()
    assigned_to_name = serializers.SerializerMethodField()

    def get_created_by_name(self, obj):
        if not obj.created_by:
            return None
        return obj.created_by.full_name or obj.created_by.email

    def get_assigned_to_name(self, obj):
        if not obj.assigned_to:
            return None
        return obj.assigned_to.full_name or obj.assigned_to.email

    class Meta:
        model  = Report
        fields = '__all__'
        read_only_fields = ['created_by', 'assigned_to', 'created_at']