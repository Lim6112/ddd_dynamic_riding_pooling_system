import { Ride } from "../../domain/entities/Ride";
import { RideRepository } from "../../domain/repositories/RideRepository";
import { Location } from "../../domain/value-objects/Location";
import { randomUUID } from "crypto";

export interface RequestRideCommand {
    passengerId: string;
    pickupLat: number;
    pickupLon: number;
    dropoffLat: number;
    dropoffLon: number;
    passengerCount: number;
}

export class RequestRideUseCase {
    constructor(private rideRepository: RideRepository) { }

    async execute(command: RequestRideCommand): Promise<Ride> {
        const pickupLocation = new Location(command.pickupLat, command.pickupLon);
        const dropoffLocation = new Location(command.dropoffLat, command.dropoffLon);
        const rideId = randomUUID();

        const ride = new Ride(
            rideId,
            command.passengerId,
            pickupLocation,
            dropoffLocation,
            command.passengerCount
        );

        await this.rideRepository.save(ride);
        return ride;
    }
}
