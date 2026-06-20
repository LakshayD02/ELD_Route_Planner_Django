import sys
import os
import django

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'trip_planner.settings')
django.setup()

from api.helpers import generate_eld_schedule

try:
    print("Testing schedule...")
    schedule = generate_eld_schedule(total_driving_hours=42.5, total_distance_miles=2700, cycle_used=10)
    print("Success! Days generated:", len(schedule))
except Exception as e:
    import traceback
    traceback.print_exc()
