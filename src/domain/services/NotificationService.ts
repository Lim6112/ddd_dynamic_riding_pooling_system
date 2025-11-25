import { Notification, NotificationType } from '../value-objects/Notification';
import { RouteStop } from '../value-objects/RouteStop';
import { Coordinates } from '../value-objects/Coordinates';

export interface NotificationRule {
    triggerDistanceRatio: number; // 0.0 to 1.0, where 1.0 is at the stop
    estimatedTimeMinutes: number;
}

export class NotificationService {
    private notifiedStops: Set<string> = new Set();

    // Default rule: notify when vehicle is 10% away from the stop (simulates 1 minute)
    private readonly defaultRule: NotificationRule = {
        triggerDistanceRatio: 0.9, // Trigger when 90% of the way to the stop
        estimatedTimeMinutes: 1
    };

    /**
     * Check if vehicle is approaching a stop and should trigger a notification
     * @param currentPosition Current vehicle position
     * @param previousPosition Previous vehicle position
     * @param nextStop The next stop on the route
     * @param rule Notification rule (optional, uses default if not provided)
     * @returns Notification if approaching threshold is crossed, null otherwise
     */
    checkApproaching(
        currentPosition: Coordinates,
        previousPosition: Coordinates,
        nextStop: RouteStop,
        rule: NotificationRule = this.defaultRule
    ): Notification | null {
        const stopKey = `${nextStop.rideId}-${nextStop.location.name}-${nextStop.type}`;

        // Don't notify again for the same stop
        if (this.notifiedStops.has(stopKey)) {
            return null;
        }

        const distanceToStop = this.calculateDistance(currentPosition, nextStop.location.coordinates);
        const previousDistanceToStop = this.calculateDistance(previousPosition, nextStop.location.coordinates);

        // Calculate the total distance from the start of this leg
        const totalDistance = previousDistanceToStop;

        // Calculate progress ratio (0.0 = start, 1.0 = arrived)
        const progressRatio = totalDistance > 0
            ? 1 - (distanceToStop / totalDistance)
            : 1;

        // Check if we've crossed the notification threshold
        if (progressRatio >= rule.triggerDistanceRatio) {
            this.notifiedStops.add(stopKey);

            return Notification.createArrivalSoonNotification(
                nextStop.rideId,
                nextStop.passengerName,
                nextStop.location.name,
                rule.estimatedTimeMinutes
            );
        }

        return null;
    }

    /**
     * Create notification when vehicle arrives at a stop
     */
    createArrivalNotification(stop: RouteStop): Notification {
        return Notification.createArrivedNotification(
            stop.rideId,
            stop.passengerName,
            stop.location.name
        );
    }

    /**
     * Create notification when pickup is complete
     */
    createPickupNotification(stop: RouteStop): Notification {
        return Notification.createPickupCompleteNotification(
            stop.rideId,
            stop.passengerName,
            stop.location.name
        );
    }

    /**
     * Create notification when dropoff is complete
     */
    createDropoffNotification(stop: RouteStop): Notification {
        return Notification.createDropoffCompleteNotification(
            stop.rideId,
            stop.passengerName,
            stop.location.name
        );
    }

    /**
     * Reset notification state (useful for replaying animations)
     */
    reset(): void {
        this.notifiedStops.clear();
    }

    /**
     * Calculate distance between two coordinates (simple Euclidean distance)
     */
    private calculateDistance(a: Coordinates, b: Coordinates): number {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}
