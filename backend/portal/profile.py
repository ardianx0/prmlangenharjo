from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.urls import reverse
from django.utils.http import content_disposition_header
from django.views.decorators.http import require_safe
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import Enterprise, Leader, Priority, Profile, Program, RelatedLink, Schedule


def lines(text):
    return [line.strip() for line in text.splitlines() if line.strip()]


@api_view(['GET'])
@permission_classes([AllowAny])
def profile(request):
    org = get_object_or_404(Profile, pk=1)
    priorities = list(Priority.objects.select_related('program'))
    services = list(Program.objects.values(
        'slug', 'name', 'group', 'icon', 'summary', 'chair', 'secretary', 'members', 'activities', 'featured',
    ))
    for service in services:
        for key in ('members', 'activities'):
            service[key] = lines(service[key])
    return Response({
        'organization': {
            'name': org.name, 'shortName': org.short_name, 'period': org.period,
            'location': f'{org.district}, {org.regency}', 'village': org.village,
            'district': org.district, 'regency': org.regency, 'address': org.address,
            'hours': org.hours, 'phone': org.phone, 'email': org.email,
            'tagline': org.tagline, 'introduction': org.introduction,
            'founded': org.founded, 'decree': org.decree, 'about': org.about,
            'history': org.history, 'vision': org.vision, 'mission': lines(org.mission),
        },
        'leadership': list(Leader.objects.values('id', 'name', 'role', 'section', 'note', 'featured')),
        'services': services,
        'priorities': [item.name for item in priorities],
        'focus': [
            {'title': item.enterprise_focus, 'description': item.name,
             'slug': item.program.slug if item.program else None}
            for item in priorities if item.enterprise_focus
        ],
        'enterprises': list(Enterprise.objects.values('id', 'name', 'description')),
        'links': list(RelatedLink.objects.values('id', 'name', 'url')),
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
