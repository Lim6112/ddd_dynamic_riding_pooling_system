import { Location, StopType } from "../../domain/value-objects/Location";
import { RouteStop } from "../../domain/value-objects/RouteStop";
import { RoutingService } from "../../domain/services/RoutingService";

export class MockRoutingService implements RoutingService {
    private readonly AVERAGE_SPEED_KM_PER_HOUR = 30; // Average city speed

    async calculateDistance(from: Location, to: Location): Promise<number> {
        console.log(`[External System] Calculating distance from ${from} to ${to}`);
        // Simple Euclidean distance (in practice, would use real routing API)
        return Math.sqrt(
            Math.pow(to.latitude - from.latitude, 2) + Math.pow(to.longitude - from.longitude, 2)
        );
    }

    async optimizeStops(stops: RouteStop[], currentLocation: Location): Promise<RouteStop[]> {
        console.log(`[External System] Optimizing ${stops.length} stops`);

        // Simple nearest-neighbor algorithm
        // In practice, would use sophisticated routing algorithms or external APIs

        const optimized: RouteStop[] = [];
        const remaining = [...stops];
        let current = currentLocation;

        // First, process all pickups
        const pickups = remaining.filter(s => s.type === StopType.PICKUP);
        const dropoffs = remaining.filter(s => s.type === StopType.DROPOFF);

        while (pickups.length > 0) {
            const nearest = await this.findNearestStop(current, pickups);
            optimized.push(nearest);
            current = nearest.location;
            pickups.splice(pickups.indexOf(nearest), 1);
        }

        // Then, process all dropoffs
        while (dropoffs.length > 0) {
            const nearest = await this.findNearestStop(current, dropoffs);
            optimized.push(nearest);
            current = nearest.location;
            dropoffs.splice(dropoffs.indexOf(nearest), 1);
        }

        return optimized;
    }

    async estimateArrivalTime(currentLocation: Location, destination: Location): Promise<Date> {
        const distance = await this.calculateDistance(currentLocation, destination);
        // Convert distance to approximate km (very rough approximation)
        const distanceKm = distance * 111; // 1 degree ≈ 111 km
        const hours = distanceKm / this.AVERAGE_SPEED_KM_PER_HOUR;
        const minutes = hours * 60;

        const arrivalTime = new Date();
        arrivalTime.setMinutes(arrivalTime.getMinutes() + minutes);

        return arrivalTime;
    }

    private async findNearestStop(from: Location, stops: RouteStop[]): Promise<RouteStop> {
        let nearest = stops[0];
        let minDistance = await this.calculateDistance(from, nearest.location);

        for (let i = 1; i < stops.length; i++) {
            const distance = await this.calculateDistance(from, stops[i].location);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = stops[i];
            }
        }

        return nearest;
    }
}

