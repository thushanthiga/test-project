from rest_framework import serializers
from .models import APIKey, LocalModel

class APIKeySerializer(serializers.ModelSerializer):
    key = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = APIKey
        fields = ['id', 'provider', 'label', 'is_active', 'created_at', 'updated_at', 'key']
    
    def create(self, validated_data):
        key = validated_data.pop('key', None)
        instance = super().create(validated_data)
        if key:
            instance.set_key(key)
            instance.save()
        return instance

    def update(self, instance, validated_data):
        key = validated_data.pop('key', None)
        instance = super().update(instance, validated_data)
        if key:
            instance.set_key(key)
            instance.save()
        return instance

class LocalModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = LocalModel
        fields = '__all__'
