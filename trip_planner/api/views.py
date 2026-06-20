from rest_framework.decorators import api_view
from rest_framework.response import Response
from .helpers import geocode, get_route, generate_eld_schedule
from .models import Trip, DailyLog

@api_view(['POST'])
def calculate_trip(request):
    data = request.data
    current = data.get('current_location')
    pickup = data.get('pickup_location')
    dropoff = data.get('dropoff_location')
    cycle_used = float(data.get('cycle_used', 0))

    cur_lat, cur_lon = geocode(current)
    p_lat, p_lon = geocode(pickup)
    d_lat, d_lon = geocode(dropoff)

    if None in (cur_lat, p_lat, d_lat):
        return Response({'error': 'Could not geocode one or more addresses'}, status=400)

    route1, dist1, dur1 = get_route((cur_lat, cur_lon), (p_lat, p_lon))
    route2, dist2, dur2 = get_route((p_lat, p_lon), (d_lat, d_lon))

    if not route1 or not route2:
        return Response({'error': 'Could not retrieve route'}, status=400)

    total_dist = dist1 + dist2
    total_drive_hours = dur1 + dur2

    stops = [
        {'type': 'pickup', 'lat': p_lat, 'lon': p_lon, 'description': 'Pickup Location'},
        {'type': 'dropoff', 'lat': d_lat, 'lon': d_lon, 'description': 'Dropoff Location'}
    ]

    full_route = route1 + route2
    logs = generate_eld_schedule(total_drive_hours, total_dist, cycle_used)

    # Save to the database
    trip = Trip.objects.create(
        current_location=current,
        pickup_location=pickup,
        dropoff_location=dropoff,
        cycle_used=cycle_used,
        total_distance_miles=total_dist,
        total_driving_hours=total_drive_hours
    )
    for idx, day_activities in enumerate(logs):
        DailyLog.objects.create(
            trip=trip,
            day_number=idx + 1,
            activities=day_activities
        )

    return Response({
        'route': full_route,
        'stops': stops,
        'total_distance_miles': total_dist,
        'total_driving_hours': total_drive_hours,
        'daily_logs': logs
    })