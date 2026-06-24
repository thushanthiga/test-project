from rest_framework import serializers
from .models import Document, DocumentChunk

class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = '__all__'
        read_only_fields = ['file_type', 'file_size', 'processed']

    def create(self, validated_data):
        file = validated_data.get('file')
        if file:
            validated_data['file_type'] = file.name.split('.')[-1].lower()
            validated_data['file_size'] = file.size
        return super().create(validated_data)

class DocumentChunkSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentChunk
        fields = '__all__'
