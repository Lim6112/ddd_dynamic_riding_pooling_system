export class Location {
    constructor(public readonly latitude: number, public readonly longitude: number) {
        if (latitude < -90 || latitude > 90) throw new Error("Invalid latitude");
        if (longitude < -180 || longitude > 180) throw new Error("Invalid longitude");
    }

    toString(): string {
        return `${this.latitude},${this.longitude}`;
    }
}

export class Money {
    constructor(public readonly amount: number, public readonly currency: string) {
        if (amount < 0) throw new Error("Amount cannot be negative");
    }

    add(other: Money): Money {
        if (this.currency !== other.currency) throw new Error("Currency mismatch");
        return new Money(this.amount + other.amount, this.currency);
    }

    multiply(factor: number): Money {
        return new Money(this.amount * factor, this.currency);
    }
}

export enum RideStatus {
    REQUESTED = "REQUESTED",
    VEHICLE_ASSIGNED = "VEHICLE_ASSIGNED",
    PICKUP_IN_PROGRESS = "PICKUP_IN_PROGRESS",
    IN_TRANSIT = "IN_TRANSIT",
    DROPOFF_IN_PROGRESS = "DROPOFF_IN_PROGRESS",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
}

export enum StopType {
    PICKUP = "PICKUP",
    DROPOFF = "DROPOFF",
}

export enum StopStatus {
    PENDING = "PENDING",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
}

export enum RouteStatus {
    ACTIVE = "ACTIVE",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
}

