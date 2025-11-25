import { Location, StopType, StopStatus } from "./Location";

export class RouteStop {
    constructor(
        public readonly id: string,
        public readonly rideId: string,
        public readonly location: Location,
        public readonly type: StopType,
        public readonly passengerCount: number,
        public status: StopStatus = StopStatus.PENDING,
        public estimatedArrival: Date | null = null,
        public actualArrival: Date | null = null
    ) { }

    complete(arrivalTime: Date = new Date()): void {
        if (this.status === StopStatus.COMPLETED) {
            throw new Error("Stop is already completed");
        }
        this.status = StopStatus.COMPLETED;
        this.actualArrival = arrivalTime;
    }

    startProgress(): void {
        if (this.status !== StopStatus.PENDING) {
            throw new Error("Stop must be pending to start progress");
        }
        this.status = StopStatus.IN_PROGRESS;
    }

    toString(): string {
        return `${this.type} for Ride ${this.rideId} at ${this.location.toString()} (${this.passengerCount} passengers)`;
    }
}
