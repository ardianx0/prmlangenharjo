from pathlib import Path

from django.contrib.auth import authenticate
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAdminUser, SAFE_METHODS
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .models import Document, Event, Message, News


class PublicThrottle(AnonRateThrottle):
    rate = '10/minute'


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([PublicThrottle])
def login(request):
    user = authenticate(request, username=request.data.get('username'), password=request.data.get('password'))
    if not user or not user.is_staff:
        return Response(status=403)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key})


@api_view(['POST'])
def logout(request):
    request.auth.delete()
    return Response(status=204)


def check_size(file):
    if file.size > 1_000_000:
        raise serializers.ValidationError('Ukuran maksimal 1 MB.')


class NewsSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)
    imageAlt = serializers.CharField(source='image_alt', allow_blank=True, max_length=255, required=False)

    class Meta:
        model = News
        fields = ['id', 'title', 'slug', 'date', 'summary', 'body', 'status', 'image', 'imageAlt']

    def validate_image(self, file):
        if file:
            check_size(file)
            if file.image.format not in ('JPEG', 'PNG', 'WEBP'):
                raise serializers.ValidationError('Format gambar tidak didukung.')
            file.name = 'image.' + file.image.format.lower()
        return file


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ['id', 'title', 'date', 'location', 'description']


class DocumentSerializer(serializers.ModelSerializer):
    url = serializers.FileField(source='file', read_only=True)

    class Meta:
        model = Document
        fields = ['id', 'title', 'description', 'file', 'url', 'filename']
        extra_kwargs = {'file': {'write_only': True}, 'filename': {'read_only': True}}

    def validate(self, attrs):
        if file := attrs.get('file'):
            check_size(file)
            suffix = Path(file.name).suffix.lower()
            data = file.read()
            file.seek(0)
            if suffix == '.txt':
                try:
                    data.decode('utf-8')
                except UnicodeDecodeError:
                    raise serializers.ValidationError('Gunakan TXT UTF-8.')
                file.content_type = 'text/plain'
            elif suffix == '.pdf' and data.startswith(b'%PDF-'):
                file.content_type = 'application/pdf'
            else:
                raise serializers.ValidationError('Gunakan PDF atau TXT.')
            attrs['filename'] = file.name
        return attrs


class MessageSerializer(serializers.ModelSerializer):
    name = serializers.CharField(min_length=2, max_length=150)
    subject = serializers.CharField(min_length=3, max_length=255)
    body = serializers.CharField(min_length=10, max_length=5000)

    class Meta:
        model = Message
        fields = ['id', 'name', 'email', 'subject', 'body', 'date', 'read']
        read_only_fields = ['date', 'read']


class ContentViewSet(viewsets.ModelViewSet):
    file_field = None

    def get_permissions(self):
        return [AllowAny()] if self.request.method in SAFE_METHODS else [IsAdminUser()]

    def perform_update(self, serializer):
        old = getattr(serializer.instance, self.file_field, None) if self.file_field else None
        instance = serializer.save()
        if old and old.name != getattr(instance, self.file_field).name:
            transaction.on_commit(lambda: old.storage.delete(old.name))

    def perform_destroy(self, instance):
        old = getattr(instance, self.file_field) if self.file_field else None
        instance.delete()
        if old:
            transaction.on_commit(lambda: old.storage.delete(old.name))


class NewsViewSet(ContentViewSet):
    serializer_class = NewsSerializer
    queryset = News.objects.all()
    file_field = 'image'

    def get_queryset(self):
        if self.request.user.is_staff:
            return super().get_queryset()
        return self.queryset.filter(status='published', date__lte=timezone.localdate())


class EventViewSet(ContentViewSet):
    serializer_class = EventSerializer
    queryset = Event.objects.all()


class DocumentViewSet(ContentViewSet):
    serializer_class = DocumentSerializer
    queryset = Document.objects.all()
    file_field = 'file'


class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    queryset = Message.objects.all()
    http_method_names = ['get', 'post', 'patch', 'head', 'options']
    throttle_classes = [PublicThrottle]

    def get_permissions(self):
        return [AllowAny()] if self.action == 'create' else [IsAdminUser()]

    def partial_update(self, request, *args, **kwargs):
        message = self.get_object()
        message.read = True
        message.save(update_fields=['read'])
        return Response(self.get_serializer(message).data)
