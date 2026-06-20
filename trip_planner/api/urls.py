from django.urls import path
# pyrefly: ignore [missing-import]
from .views import calculate_trip

urlpatterns = [
    path('calculate/', calculate_trip, name='calculate'),
]