from django.contrib import admin

from .models import Document, Enterprise, Event, Leader, Message, News, Priority, Profile, Program, RelatedLink, Schedule

admin.site.site_header = 'Admin Website PRM Langenharjo'


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'kind', 'parent_organization', 'district')
    def has_add_permission(self, request):
        return not Profile.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Enterprise, Priority, RelatedLink, Schedule)
class OrderedAdmin(admin.ModelAdmin):
    list_display = ('name', 'position')
    list_editable = ('position',)
    search_fields = ('name',)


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
class NewsAdmin(admin.ModelAdmin):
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
class DocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'filename', 'created')
    search_fields = ('title', 'filename')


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
