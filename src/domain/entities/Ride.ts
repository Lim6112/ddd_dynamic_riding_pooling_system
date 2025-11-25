import { Location, Money, RideStatus } from "../value-objects/Location";

export class Passenger {
    constructor(public readonly id: string, public readonly name: string) { }
}

export class Vehicle {
    public assignedRideIds: string[] = [];
    public currentPassengerCount: number = 0;

    constructor(
        public readonly id: string,
        public readonly type: string,
        public readonly capacity: number,
        public location: Location,
        public isAvailable: boolean = true
    ) { }

    canAcceptRide(passengerCount: number): boolean {
        return this.currentPassengerCount + passengerCount <= this.capacity;
    }

    acceptRide(rideId: string, passengerCount: number): void {
        if (!this.canAcceptRide(passengerCount)) {
            throw new Error(`Vehicle ${this.id} cannot accept ${passengerCount} passengers. Current: ${this.currentPassengerCount}/${this.capacity}`);
        }
        this.assignedRideIds.push(rideId);
        this.currentPassengerCount += passengerCount;
    }

    completeRide(rideId: string, passengerCount: number): void {
        const index = this.assignedRideIds.indexOf(rideId);
        if (index === -1) {
            throw new Error(`Ride ${rideId} not found in vehicle ${this.id}`);
        }
        this.assignedRideIds.splice(index, 1);
        this.currentPassengerCount -= passengerCount;

        if (this.assignedRideIds.length === 0) {
            this.isAvailable = true;
        }
    }
}

export class Ride {
    public status: RideStatus;
    public vehicleId: string | null = null;
    public price: Money | null = null;
    public pooledWith: string[] = []; // Other ride IDs sharing the same vehicle

    constructor(
        public readonly id: string,
        public readonly passengerId: string,
        public readonly pickupLocation: Location,
        public readonly dropoffLocation: Location,
        public readonly passengerCount: number
    ) {
        this.status = RideStatus.REQUESTED;
    }

    assignVehicle(vehicleId: string, basePrice: Money) {
        if (this.status !== RideStatus.REQUESTED) {
            throw new Error("Ride is not in REQUESTED state");
        }
        this.vehicleId = vehicleId;

        // Apply 20% discount for 4 or more passengers
        if (this.passengerCount >= 4) {
            this.price = basePrice.multiply(0.8);
        } else {
            this.price = basePrice;
        }

        this.status = RideStatus.VEHICLE_ASSIGNED;
    }

    complete() {
        if (this.status !== RideStatus.VEHICLE_ASSIGNED &&
            this.status !== RideStatus.IN_TRANSIT &&
            this.status !== RideStatus.DROPOFF_IN_PROGRESS) {
            throw new Error("Cannot complete ride from status: " + this.status);
        }
        this.status = RideStatus.COMPLETED;
    }

    updateStatus(newStatus: RideStatus): void {
        this.status = newStatus;
    }
}
