"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.urls import include, path
from django.views.decorators.http import require_safe
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import SimpleRouter

from portal import api, dashboard, profile

router = SimpleRouter()
router.register('berita', api.PublicNewsViewSet, basename='public-news')
router.register('agenda', api.PublicEventViewSet, basename='public-agenda')
router.register('pengurus', api.LeaderViewSet)
router.register('layanan', api.ProgramViewSet)
router.register('tautan', api.LinkViewSet)
router.register('dokumen', api.DocumentViewSet)
router.register('pesan', api.ContactViewSet, basename='contact')

manage_router = SimpleRouter()
manage_router.register('berita', api.NewsViewSet)
manage_router.register('agenda', api.EventViewSet)
manage_router.register('pesan', api.MessageViewSet)
manage_router.register('struktur', api.ManageLeaderViewSet, basename='manage-leader')
manage_router.register('majelis-lembaga', api.ManageProgramViewSet, basename='manage-program')
manage_router.register('amal-usaha', dashboard.ManageEnterpriseViewSet)
manage_router.register('prioritas', dashboard.ManagePriorityViewSet)
manage_router.register('jadwal-rutin', dashboard.ManageScheduleViewSet)
manage_router.register('tautan', dashboard.ManageLinkViewSet, basename='manage-link')


def health(request):
    return JsonResponse({'status': 'ok'})


@require_safe
def api_index(request):
    endpoints = ('profil', 'pengurus', 'layanan', 'berita', 'agenda', 'tautan', 'dokumen', 'docs', 'schema')
    return JsonResponse({name: request.build_absolute_uri(f'{name}/') for name in endpoints})


urlpatterns = [
    path('healthz/', health),
    path('admin/', admin.site.urls),
    path('api/', api_index),
    path('api/profil/', profile.profile),
    path('api/profil/unduh/', profile.download, name='profile-download'),
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/auth/token/', api.login),
    path('api/auth/logout/', api.logout),
    path('api/login/', api.login),
    path('api/logout/', api.logout),
    path('api/kelola/profil/', dashboard.ManageProfileView.as_view(), name='manage-profile'),
    path('api/kelola/', include(manage_router.urls)),
    path('api/', include(router.urls)),
]
if settings.DEBUG and settings.STORAGES['default']['BACKEND'].endswith('FileSystemStorage'):
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
