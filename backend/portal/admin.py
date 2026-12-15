from django.contrib import admin

from .models import Enterprise, Leader, Priority, Profile, Program, RelatedLink, Schedule


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not Profile.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Enterprise, Priority, RelatedLink, Schedule)
class OrderedAdmin(admin.ModelAdmin):
    list_display = ('name', 'position')
    list_editable = ('position',)


@admin.register(Program)
class ProgramAdmin(OrderedAdmin):
    list_display = ('name', 'group', 'featured', 'position')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Leader)
class LeaderAdmin(OrderedAdmin):
    list_display = ('name', 'role', 'featured', 'position')
