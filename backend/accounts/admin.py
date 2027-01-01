from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import TrickProgress, User

<<<<<<< HEAD
class TrickProgressInline(admin.TabularInline):
    model = TrickProgress
    eextra = 0

# Register your models here.
=======
# Register your models here.
class TrickProgressInline(admin.TabularInline):
    model = TrickProgress
    extra = 0
    
>>>>>>> 16d2e5012e8c7e7333beb21b2c29274cebcb620c
@admin.register(User)
class SlamUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'handle', 'level', 'setup_complete', 'date_joined']
    search_fields = ['username', 'email', 'handle']
    fieldsets = UserAdmin.fieldsets + (
        ('Skater profile', {'fields': ['handle', 'display_name', 'who', 'level', 'setup_complete']}),
    )
    inlines = [TrickProgressInline]    