from pathlib import Path

from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import F, Q
from django.db.models.deletion import ProtectedError
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view, inline_serializer
from rest_framework import filters, mixins, serializers, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, BasePermission, SAFE_METHODS
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .models import Document, Event, Leader, Message, News, Program, RelatedLink


class PublicThrottle(AnonRateThrottle):
    rate = '10/minute'


class ContactThrottle(AnonRateThrottle):
    scope = 'contact'
    rate = '5/hour'

    def get_cache_key(self, request, view):
        return self.cache_format % {'scope': self.scope, 'ident': self.get_ident(request)}


class PortalStaff(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_active and request.user.is_staff)


class StaffCredentialsSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)


@extend_schema(request=StaffCredentialsSerializer, responses={200: inline_serializer(
    name='StaffToken', fields={'token': serializers.CharField()},
)})
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([PublicThrottle])
def login(request):
    credentials = StaffCredentialsSerializer(data=request.data)
    credentials.is_valid(raise_exception=True)
    user = authenticate(request, **credentials.validated_data)
    if not user or not user.is_staff:
        return Response(status=403)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key})


@extend_schema(request=None, responses={204: None})
@api_view(['POST'])
def logout(request):
    request.auth.delete()
    return Response(status=204)


def check_size(file):
    if file.size > 1_000_000:
        raise serializers.ValidationError('Ukuran maksimal 1 MB.')


class NewsSerializer(serializers.ModelSerializer):
    archiveYear = serializers.IntegerField(source='archive_year', read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)
    imageAlt = serializers.CharField(source='image_alt', allow_blank=True, max_length=255, required=False)
    imageCredit = serializers.CharField(source='image_credit', allow_blank=True, max_length=255, required=False)
    sourceUrl = serializers.URLField(source='source_url', allow_blank=True, max_length=500, required=False)

    class Meta:
        model = News
        fields = ['id', 'title', 'byline', 'slug', 'date', 'archiveYear', 'summary', 'body', 'status', 'image',
                  'imageAlt', 'imageCredit', 'sourceUrl']
        read_only_fields = ['byline']

    def validate_image(self, file):
        if file:
            check_size(file)
            if file.image.format not in ('JPEG', 'PNG', 'WEBP'):
                raise serializers.ValidationError('Format gambar tidak didukung.')
            file.name = 'image.' + file.image.format.lower()
        return file


class EventSerializer(serializers.ModelSerializer):
    startTime = serializers.TimeField(source='start_time', required=False, allow_null=True, format='%H:%M')

    class Meta:
        model = Event
        fields = ['id', 'title', 'date', 'startTime', 'location', 'description']

    def validate_title(self, value):
        if len(value) < 2:
            raise serializers.ValidationError('Isi nama kegiatan dengan minimal 2 karakter.')
        return value


class LeaderSerializer(serializers.ModelSerializer):
    photo = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Leader
        fields = ['id', 'name', 'role', 'section', 'note', 'featured', 'period', 'photo', 'position']

    def validate_photo(self, value):
        if value:
            check_size(value)
        return value


class ProgramSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Program
        fields = ['id', 'slug', 'name', 'group', 'icon', 'summary', 'description', 'image',
                  'chair', 'secretary', 'members', 'activities', 'featured', 'position']

    def validate_image(self, value):
        if value:
            check_size(value)
        return value


class LinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = RelatedLink
        fields = ['id', 'name', 'url', 'position']

    def validate_url(self, value):
        if not value.startswith(('https://', 'http://')):
            raise serializers.ValidationError('Masukkan URL HTTP atau HTTPS.')
        return value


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
    sentAt = serializers.DateTimeField(source='created', read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'name', 'email', 'subject', 'body', 'date', 'sentAt', 'read']
        read_only_fields = ['date', 'read']

    def validate_body(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError('Tulis pesan dengan minimal 10 karakter.')
        return value


class ContentViewSet(viewsets.ModelViewSet):
    file_field = None

    def get_permissions(self):
        return [AllowAny()] if self.request.method in SAFE_METHODS else [PortalStaff()]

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

    def get_permissions(self):
        return [PortalStaff()]


class NewsPagination(PageNumberPagination):
    page_size = 6


class PublicNewsViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NewsSerializer
    permission_classes = [AllowAny]
    pagination_class = NewsPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'body']
    lookup_field = 'slug'

    def get_queryset(self):
        return News.objects.published().order_by('-date', '-created', 'pk')


class EventViewSet(ContentViewSet):
    serializer_class = EventSerializer
    queryset = Event.objects.all()

    def get_permissions(self):
        return [PortalStaff()]


@extend_schema_view(list=extend_schema(parameters=[OpenApiParameter(
    'waktu', str, enum=['akan-datang', 'selesai'],
)]))
class PublicEventViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [AllowAny]
    queryset = Event.objects.all()

    def get_queryset(self):
        now = timezone.localtime()
        upcoming = Q(date__gt=now.date()) | (
            Q(date=now.date()) & (Q(start_time__isnull=True) | Q(start_time__gte=now.time()))
        )
        match self.request.query_params.get('waktu'):
            case 'akan-datang':
                return self.queryset.filter(upcoming).order_by('date', F('start_time').asc(nulls_last=True), 'pk')
            case 'selesai':
                return self.queryset.exclude(upcoming).order_by('-date', F('start_time').desc(nulls_last=True), 'pk')
        return self.queryset


class LeaderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LeaderSerializer
    permission_classes = [AllowAny]
    queryset = Leader.objects.all()


class ManageLeaderViewSet(ContentViewSet):
    serializer_class = LeaderSerializer
    queryset = Leader.objects.all()
    file_field = 'photo'

    def get_permissions(self):
        return [PortalStaff()]


class ProgramViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProgramSerializer
    permission_classes = [AllowAny]
    queryset = Program.objects.all()
    lookup_field = 'slug'


class ManageProgramViewSet(ContentViewSet):
    serializer_class = ProgramSerializer
    queryset = Program.objects.all()
    file_field = 'image'

    def get_permissions(self):
        return [PortalStaff()]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response({'detail': 'Jadwal rutin masih terhubung. Kelola jadwal tersebut di Django Admin terlebih dahulu.'}, status=409)


class LinkViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LinkSerializer
    permission_classes = [AllowAny]
    queryset = RelatedLink.objects.all()


class DocumentViewSet(ContentViewSet):
    serializer_class = DocumentSerializer
    queryset = Document.objects.all()
    file_field = 'file'


class ContactViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    serializer_class = MessageSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ContactThrottle]


class MessageViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = MessageSerializer
    permission_classes = [PortalStaff]
    queryset = Message.objects.all()

    @extend_schema(request=None, responses=MessageSerializer)
    def partial_update(self, request, *args, **kwargs):
        message = self.get_object()
        message.read = True
        message.save(update_fields=['read'])
        return Response(self.get_serializer(message).data)
