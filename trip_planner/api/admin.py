from django.contrib import admin
from .models import Trip, DailyLog

class DailyLogInline(admin.TabularInline):
    model = DailyLog
    extra = 0

@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ('id', 'current_location', 'pickup_location', 'dropoff_location', 'total_distance_miles', 'total_driving_hours', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('current_location', 'pickup_location', 'dropoff_location')
    inlines = [DailyLogInline]

@admin.register(DailyLog)
class DailyLogAdmin(admin.ModelAdmin):
    list_display = ('id', 'trip', 'day_number')
    list_filter = ('day_number',)
