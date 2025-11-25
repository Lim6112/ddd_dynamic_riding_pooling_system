import { Location, RouteStatus, StopType } from "../value-objects/Location";
import { RouteStop } from "../value-objects/RouteStop";
import { randomUUID } from "crypto";

export class Route {
    public status: RouteStatus;
    public stops: RouteStop[];

    constructor(
        public readonly id: string,
        public readonly vehicleId: string,
        stops: RouteStop[] = []
    ) {
        this.status = RouteStatus.ACTIVE;
        this.stops = stops;
    }

    addPickup(rideId: string, location: Location, passengerCount: number): RouteStop {
        const stop = new RouteStop(
            randomUUID(),
            rideId,
            location,
            StopType.PICKUP,
            passengerCount
        );
        this.stops.push(stop);
        return stop;
    }

    addDropoff(rideId: string, location: Location, passengerCount: number): RouteStop {
        const stop = new RouteStop(
            randomUUID(),
            rideId,
            location,
            StopType.DROPOFF,
            passengerCount
        );
        this.stops.push(stop);
        return stop;
    }

    optimizeRoute(currentLocation: Location): void {
        // Simple nearest-neighbor optimization
        // Separate pending pickups and dropoffs
        const pendingStops = this.stops.filter(s => s.status === StopStatus.PENDING);
        const completedStops = this.stops.filter(s => s.status !== StopStatus.PENDING);

        if (pendingStops.length === 0) {
            return;
        }

        // Group by ride to ensure pickup before dropoff
        const rideStops = new Map<string, { pickup: RouteStop | null, dropoff: RouteStop | null }>();

        pendingStops.forEach(stop => {
            if (!rideStops.has(stop.rideId)) {
                rideStops.set(stop.rideId, { pickup: null, dropoff: null });
            }
            const rideStop = rideStops.get(stop.rideId)!;
            if (stop.type === StopType.PICKUP) {
                rideStop.pickup = stop;
            } else {
                rideStop.dropoff = stop;
            }
        });

        // Simple optimization: prioritize pickups, then dropoffs
        const optimizedStops: RouteStop[] = [];
        let current = currentLocation;

        // First, add all pickups in nearest-neighbor order
        const pickups = Array.from(rideStops.values())
            .map(rs => rs.pickup)
            .filter(p => p !== null) as RouteStop[];

        while (pickups.length > 0) {
            const nearest = this.findNearestStop(current, pickups);
            optimizedStops.push(nearest);
            current = nearest.location;
            pickups.splice(pickups.indexOf(nearest), 1);
        }

        // Then, add all dropoffs in nearest-neighbor order
        const dropoffs = Array.from(rideStops.values())
            .map(rs => rs.dropoff)
            .filter(d => d !== null) as RouteStop[];

        while (dropoffs.length > 0) {
            const nearest = this.findNearestStop(current, dropoffs);
            optimizedStops.push(nearest);
            current = nearest.location;
            dropoffs.splice(dropoffs.indexOf(nearest), 1);
        }

        this.stops = [...completedStops, ...optimizedStops];
    }

    private findNearestStop(from: Location, stops: RouteStop[]): RouteStop {
        let nearest = stops[0];
        let minDistance = this.calculateDistance(from, nearest.location);

        for (let i = 1; i < stops.length; i++) {
            const distance = this.calculateDistance(from, stops[i].location);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = stops[i];
            }
        }

        return nearest;
    }

    private calculateDistance(from: Location, to: Location): number {
        return Math.sqrt(
            Math.pow(to.latitude - from.latitude, 2) +
            Math.pow(to.longitude - from.longitude, 2)
        );
    }

    getNextStop(): RouteStop | null {
        const pendingStop = this.stops.find(s => s.status === StopStatus.PENDING);
        return pendingStop || null;
    }

    completeStop(stopId: string): RouteStop {
        const stop = this.stops.find(s => s.id === stopId);
        if (!stop) {
            throw new Error(`Stop ${stopId} not found in route`);
        }
        stop.complete();

        // Check if all stops are completed
        if (this.stops.every(s => s.status === StopStatus.COMPLETED)) {
            this.status = RouteStatus.COMPLETED;
        }

        return stop;
    }

    getPendingStops(): RouteStop[] {
        return this.stops.filter(s => s.status === StopStatus.PENDING);
    }

    getStopsForRide(rideId: string): RouteStop[] {
        return this.stops.filter(s => s.rideId === rideId);
    }
}

// Import StopStatus from Location
import { StopStatus } from "../value-objects/Location";
