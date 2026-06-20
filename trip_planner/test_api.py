import requests
import json
import traceback

url = "http://127.0.0.1:8000/api/calculate/"
payload = {
    "current_location": "New York, NY",
    "pickup_location": "Philadelphia, PA",
    "dropoff_location": "Los Angeles, CA",
    "cycle_used": 10
}

try:
    print("Testing full API route...")
    response = requests.post(url, json=payload, timeout=60)
    print("Status code:", response.status_code)
    data = response.json()
    print("Keys in response:", data.keys())
    print("Days of logs generated:", len(data.get('daily_logs', [])))
    print("Total distance:", data.get('total_distance_miles'))
except Exception as e:
    traceback.print_exc()
