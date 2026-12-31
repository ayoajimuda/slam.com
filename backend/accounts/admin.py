from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import TrickProgress, User

# Register your models here.
class TrickProgressInline(admin.TabularInline):
    model = TrickProgress
    extra = 0
    
@admin.register(User)
class SlamUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'handle', 'level', 'setup_complete', 'date_joined']
    search_fields = ['username', 'email', 'handle']
    fieldsets = UserAdmin.fieldsets + (
        ('Skater profile', {'fields': ['handle', 'display_name', 'who', 'level', 'setup_complete']}),
    )
    inlines = [TrickProgressInline]    