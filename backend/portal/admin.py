from django.conf import settings
from django.contrib import admin
from django.db import models

from .models import Document, Enterprise, Event, Leader, Message, News, Priority, Profile, Program, RelatedLink, Schedule
from .uploads import validate_document_upload, validate_image_upload

admin.site.site_header = 'Admin Website PRM Langenharjo'
admin.site.site_title = 'Admin PRM Langenharjo'
admin.site.index_title = 'Pusat administrasi'
admin.site.index_template = 'admin/portal_index.html'
admin.site.login_template = 'admin/portal_login.html'
admin.site.site_url = next(iter(settings.CORS_ALLOWED_ORIGINS), 'http://localhost:5173').rstrip('/')


class UploadAdmin(admin.ModelAdmin):
    formfield_overrides = {
        models.ImageField: {
            'validators': [validate_image_upload],
            'help_text': 'JPG, PNG, atau WebP. Maksimal 1 MB.',
        },
        models.FileField: {
            'validators': [validate_document_upload],
            'help_text': 'PDF atau TXT UTF-8. Maksimal 1 MB.',
        },
    }


@admin.register(Profile)
class ProfileAdmin(UploadAdmin):
    list_display = ('name', 'kind', 'parent_organization', 'district')

    def has_add_permission(self, request):
        return not Profile.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Priority, RelatedLink, Schedule)
class OrderedAdmin(UploadAdmin):
    list_display = ('name', 'position')
    list_editable = ('position',)
    search_fields = ('name',)


@admin.register(Enterprise)
class EnterpriseAdmin(OrderedAdmin):
    list_display = ('name', 'address', 'has_photo', 'position')
    search_fields = ('name', 'address')

    @admin.display(boolean=True, description='Foto')
    def has_photo(self, obj):
        return bool(obj.image)


@admin.register(Program)
class ProgramAdmin(OrderedAdmin):
    list_display = ('name', 'group', 'featured', 'position')
    prepopulated_fields = {'slug': ('name',)}
    list_filter = ('group', 'featured')


@admin.register(Leader)
class LeaderAdmin(OrderedAdmin):
    list_display = ('name', 'role', 'featured', 'position')
    list_filter = ('section', 'featured')


@admin.register(News)
class NewsAdmin(UploadAdmin):
    list_display = ('title', 'date', 'status')
    list_filter = ('status',)
    search_fields = ('title', 'body')
    prepopulated_fields = {'slug': ('title',)}
    date_hierarchy = 'date'
    readonly_fields = ('byline',)


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'date', 'start_time', 'location')
    search_fields = ('title', 'location')


@admin.register(Document)
class DocumentAdmin(UploadAdmin):
    list_display = ('title', 'filename', 'created')
    search_fields = ('title', 'filename')
    readonly_fields = ('filename',)

    def save_model(self, request, obj, form, change):
        if 'file' in form.changed_data:
            obj.filename = form.cleaned_data['file'].name
        super().save_model(request, obj, form, change)


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('subject', 'name', 'created', 'read')
    list_filter = ('read',)
    search_fields = ('subject', 'name', 'email')

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
