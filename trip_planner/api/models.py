from django.db import models

class Trip(models.Model):
    current_location = models.CharField(max_length=255)
    pickup_location = models.CharField(max_length=255)
    dropoff_location = models.CharField(max_length=255)
    cycle_used = models.FloatField()
    total_distance_miles = models.FloatField()
    total_driving_hours = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Trip {self.id}: {self.current_location} -> {self.dropoff_location} ({self.created_at.strftime('%Y-%m-%d %H:%M')})"

class DailyLog(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='daily_logs')
    day_number = models.IntegerField()
    activities = models.JSONField()

    def __str__(self):
        return f"Trip {self.trip.id} - Day {self.day_number}"
