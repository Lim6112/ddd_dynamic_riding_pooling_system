export enum NotificationType {
    ARRIVAL_SOON = 'ARRIVAL_SOON',
    ARRIVED = 'ARRIVED',
    PICKUP_COMPLETE = 'PICKUP_COMPLETE',
    DROPOFF_COMPLETE = 'DROPOFF_COMPLETE'
}

export class Notification {
    constructor(
        public readonly id: string,
        public readonly type: NotificationType,
        public readonly message: string,
        public readonly rideId: string,
        public readonly passengerName: string,
        public readonly locationName: string,
        public readonly estimatedTimeMinutes: number,
        public readonly timestamp: Date = new Date()
    ) { }

    static createArrivalSoonNotification(
        rideId: string,
        passengerName: string,
        locationName: string,
        estimatedTimeMinutes: number
    ): Notification {
        return new Notification(
            `notif-${Date.now()}-${Math.random()}`,
            NotificationType.ARRIVAL_SOON,
            `${passengerName}, your vehicle will arrive at ${locationName} in ${estimatedTimeMinutes} minute${estimatedTimeMinutes !== 1 ? 's' : ''}`,
            rideId,
            passengerName,
            locationName,
            estimatedTimeMinutes
        );
    }

    static createArrivedNotification(
        rideId: string,
        passengerName: string,
        locationName: string
    ): Notification {
        return new Notification(
            `notif-${Date.now()}-${Math.random()}`,
            NotificationType.ARRIVED,
            `${passengerName}, your vehicle has arrived at ${locationName}`,
            rideId,
            passengerName,
            locationName,
            0
        );
    }

    static createPickupCompleteNotification(
        rideId: string,
        passengerName: string,
        locationName: string
    ): Notification {
        return new Notification(
            `notif-${Date.now()}-${Math.random()}`,
            NotificationType.PICKUP_COMPLETE,
            `${passengerName} picked up from ${locationName}`,
            rideId,
            passengerName,
            locationName,
            0
        );
    }

    static createDropoffCompleteNotification(
        rideId: string,
        passengerName: string,
        locationName: string
    ): Notification {
        return new Notification(
            `notif-${Date.now()}-${Math.random()}`,
            NotificationType.DROPOFF_COMPLETE,
            `${passengerName} dropped off at ${locationName}`,
            rideId,
            passengerName,
            locationName,
            0
        );
    }
}
