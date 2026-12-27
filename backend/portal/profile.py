from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.urls import reverse
from django.utils.http import content_disposition_header
from django.views.decorators.http import require_safe
from drf_spectacular.utils import extend_schema, extend_schema_field, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .api import LeaderSerializer, LinkSerializer, ProgramSerializer
from .data.hero_media import UPGRADING_SLUG
from .models import Enterprise, Leader, News, Priority, Profile, Program, RelatedLink, Schedule
from .uploads import validate_image_upload


def lines(text):
    return [line.strip() for line in text.splitlines() if line.strip()]


class OrganizationSerializer(serializers.ModelSerializer):
    shortName = serializers.CharField(source='short_name')
    parentOrganization = serializers.CharField(source='parent_organization', allow_blank=True)
    heroPrimary = serializers.ImageField(source='hero_primary', required=False, allow_null=True, validators=[validate_image_upload])
    heroSecondary = serializers.ImageField(source='hero_secondary', required=False, allow_null=True, validators=[validate_image_upload])
    useNewsCover = serializers.BooleanField(source='use_news_cover', required=False)
    mission = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        extra_kwargs = {'hero': {'validators': [validate_image_upload], 'allow_null': True}}
        fields = ['name', 'shortName', 'kind', 'parentOrganization', 'period', 'location', 'village',
                  'district', 'regency', 'address', 'hours', 'phone', 'email', 'tagline', 'introduction',
                  'founded', 'decree', 'about', 'history', 'vision', 'mission', 'hero', 'metrics',
                  'heroPrimary', 'heroSecondary', 'useNewsCover']

    def get_location(self, org) -> str:
        return f'{org.district}, {org.regency}'

    def get_mission(self, org) -> list[str]:
        return lines(org.mission)


class EnterpriseSerializer(serializers.ModelSerializer):
    mapUrl = serializers.URLField(source='map_url', max_length=1000, required=False, allow_blank=True)

    class Meta:
        model = Enterprise
        extra_kwargs = {'image': {'validators': [validate_image_upload], 'allow_null': True}}
        fields = ['id', 'name', 'description', 'address', 'mapUrl', 'image', 'position']

    def validate_mapUrl(self, value):
        if value and not value.startswith(('https://', 'http://')):
            raise serializers.ValidationError('Gunakan tautan peta HTTP atau HTTPS.')
        return value


class HeroNewsSerializer(serializers.ModelSerializer):
    imageAlt = serializers.CharField(source='image_alt')
    secondaryImage = serializers.SerializerMethodField()

    class Meta:
        model = News
        fields = ['slug', 'title', 'image', 'imageAlt', 'secondaryImage']

    @extend_schema_field(serializers.ImageField(allow_null=True))
    def get_secondaryImage(self, _article):
        image = self.context['secondary_image']
        return self.context['request'].build_absolute_uri(image.url) if image else None


@extend_schema(responses=inline_serializer(name='PortalProfile', fields={
    'organization': OrganizationSerializer(), 'leadership': LeaderSerializer(many=True),
    'heroNews': HeroNewsSerializer(allow_null=True),
    'services': serializers.ListField(child=serializers.DictField()),
    'priorities': serializers.ListField(child=serializers.CharField()),
    'focus': serializers.ListField(child=serializers.DictField()),
    'enterprises': EnterpriseSerializer(many=True),
    'links': LinkSerializer(many=True), 'recurring': serializers.ListField(child=serializers.DictField()),
    'download': serializers.DictField(),
}))
@api_view(['GET'])
@permission_classes([AllowAny])
def profile(request):
    org = get_object_or_404(Profile, pk=1)
    priorities = list(Priority.objects.select_related('program'))
    context = {'request': request}
    hero_news = News.objects.published().filter(slug=UPGRADING_SLUG).exclude(image='').first()
    services = [dict(item) for item in ProgramSerializer(Program.objects.all(), many=True, context=context).data]
    for service in services:
        for key in ('members', 'activities'):
            service[key] = lines(service[key])
    return Response({
        'organization': OrganizationSerializer(org, context=context).data,
        'heroNews': HeroNewsSerializer(hero_news, context={**context, 'secondary_image': org.hero_secondary}).data if hero_news else None,
        'leadership': LeaderSerializer(Leader.objects.all(), many=True, context=context).data,
        'services': services,
        'priorities': [item.name for item in priorities],
        'focus': [
            {'title': item.enterprise_focus, 'description': item.name,
             'slug': item.program.slug if item.program else None}
            for item in priorities if item.enterprise_focus
        ],
        'enterprises': EnterpriseSerializer(Enterprise.objects.all(), many=True, context=context).data,
        'links': LinkSerializer(RelatedLink.objects.all(), many=True).data,
        'recurring': [
            {'id': item.pk, 'title': item.name, 'schedule': item.schedule, 'slug': item.program.slug}
            for item in Schedule.objects.select_related('program')
        ],
        'download': {
            'id': 'profile', 'title': f'Ringkasan profil {org.short_name}',
            'description': org.download_description, 'filename': org.download_name,
            'url': request.build_absolute_uri(reverse('profile-download')), 'generated': True,
        },
    })


def numbered(items):
    return '\n'.join(f'{i}. {text}' for i, text in enumerate(items, 1))


@require_safe
def download(request):
    org = get_object_or_404(Profile, pk=1)
    text = '\n\n'.join([
        org.name, org.address, org.history, org.vision,
        'Misi\n' + numbered(lines(org.mission)),
        'Prioritas program\n' + numbered(Priority.objects.values_list('name', flat=True)),
        f'Sumber: {org.source}',
    ])
    response = HttpResponse(text, content_type='text/plain; charset=utf-8')
    response['Content-Disposition'] = content_disposition_header(True, org.download_name)
    return response
