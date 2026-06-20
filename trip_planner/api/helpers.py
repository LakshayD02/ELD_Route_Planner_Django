import requests
import polyline
import math
from datetime import datetime, timedelta

def geocode(address):
    url = f"https://nominatim.openstreetmap.org/search?q={address}&format=json&limit=1"
    resp = requests.get(url, headers={'User-Agent': 'TripPlanner/1.0'})
    if resp.status_code == 200:
        data = resp.json()
        if data:
            return float(data[0]['lat']), float(data[0]['lon'])
    return None, None

def get_route(origin, dest):
    url = (f"http://router.project-osrm.org/route/v1/driving/"
           f"{origin[1]},{origin[0]};{dest[1]},{dest[0]}?overview=full&geometries=polyline")
    resp = requests.get(url)
    if resp.status_code == 200 and resp.json().get('code') == 'Ok':
        route = resp.json()['routes'][0]
        distance_m = route['distance']
        duration_s = route['duration']
        poly = route['geometry']
        coords = polyline.decode(poly)
        return coords, distance_m / 1609.34, duration_s / 3600
    return None, 0, 0

def generate_eld_schedule(total_driving_hours, total_distance_miles, cycle_used, pickup_time=1.0, dropoff_time=1.0, fuel_interval=1000):
    # Time given in minutes
    remaining_drive = total_driving_hours * 60
    distance_remaining = total_distance_miles

    MAX_DRIVE_DAY = 11 * 60
    MAX_ON_DUTY_DAY = 14 * 60
    OFF_DUTY_RESET = 10 * 60
    MAX_DRIVE_NO_REST = 8 * 60
    REST_BREAK = 30
    CYCLE_LIMIT = 70 * 60
    CYCLE_RESTART = 34 * 60

    cycle_left = CYCLE_LIMIT - (cycle_used * 60)

    daily_drive = 0
    daily_on_duty = 0
    drive_since_rest = 0

    activities = []
    current_time = 0  # starts at midnight
    
    def add_act(duration, act_type):
        nonlocal current_time, cycle_left, daily_on_duty
        if duration <= 0: return
        activities.append({
            'start_minute': current_time,
            'end_minute': current_time + duration,
            'type': act_type
        })
        current_time += duration
        if act_type in ('DRIVING', 'ON_DUTY'):
            cycle_left -= duration
            daily_on_duty += duration

    def reset_day():
        nonlocal daily_drive, daily_on_duty, drive_since_rest
        daily_drive = 0
        daily_on_duty = 0
        drive_since_rest = 0

    def take_10_hour_break():
        add_act(OFF_DUTY_RESET, 'OFF_DUTY')
        reset_day()

    def take_34_hour_restart():
        add_act(CYCLE_RESTART, 'OFF_DUTY')
        nonlocal cycle_left
        cycle_left = CYCLE_LIMIT
        reset_day()

    def take_30_min_rest():
        nonlocal drive_since_rest
        add_act(REST_BREAK, 'OFF_DUTY')
        drive_since_rest = 0

    # Pickup
    if cycle_left < pickup_time * 60:
        take_34_hour_restart()
    add_act(pickup_time * 60, 'ON_DUTY')

    distance_since_fuel = 0

    while remaining_drive > 0:
        if cycle_left <= 0:
            take_34_hour_restart()
            continue

        if daily_drive >= MAX_DRIVE_DAY or daily_on_duty >= MAX_ON_DUTY_DAY:
            take_10_hour_break()
            continue

        if drive_since_rest >= MAX_DRIVE_NO_REST:
            if daily_on_duty + REST_BREAK > MAX_ON_DUTY_DAY:
                take_10_hour_break()
            else:
                take_30_min_rest()
            continue

        can_drive = min(
            remaining_drive,
            MAX_DRIVE_DAY - daily_drive,
            MAX_ON_DUTY_DAY - daily_on_duty,
            MAX_DRIVE_NO_REST - drive_since_rest,
            cycle_left
        )

        speed_miles_per_min = total_distance_miles / (total_driving_hours * 60) if total_driving_hours > 0 else 1
        dist_to_fuel = fuel_interval - distance_since_fuel
        time_to_fuel = dist_to_fuel / speed_miles_per_min

        needs_fuel = False
        if time_to_fuel <= can_drive:
            can_drive = time_to_fuel
            needs_fuel = True

        if can_drive > 0:
            add_act(can_drive, 'DRIVING')
            daily_drive += can_drive
            drive_since_rest += can_drive
            remaining_drive -= can_drive
            distance_since_fuel += can_drive * speed_miles_per_min
            distance_remaining -= can_drive * speed_miles_per_min

        if needs_fuel and remaining_drive > 0:
            if cycle_left < 30 or daily_on_duty + 30 > MAX_ON_DUTY_DAY:
                take_10_hour_break()
            else:
                add_act(30, 'ON_DUTY')
                distance_since_fuel = 0

    # Dropoff
    if cycle_left < dropoff_time * 60 or daily_on_duty + dropoff_time * 60 > MAX_ON_DUTY_DAY:
        take_10_hour_break()
        if cycle_left < dropoff_time * 60:
            take_34_hour_restart()
            
    add_act(dropoff_time * 60, 'ON_DUTY')

    days = []
    for act in activities:
        act_start = act['start_minute']
        act_end = act['end_minute']
        act_type = act['type']

        while act_start < act_end:
            day_index = int(act_start) // (24 * 60)
            next_boundary = (day_index + 1) * (24 * 60)
            chunk_end = min(act_end, next_boundary)
            
            while len(days) <= day_index:
                days.append([])
            
            rel_start = act_start - day_index * (24 * 60)
            rel_end = chunk_end - day_index * (24 * 60)
            
            days[day_index].append({
                'start_minute': rel_start,
                'end_minute': rel_end,
                'type': act_type
            })
            
            act_start = chunk_end

    return days