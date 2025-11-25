import { RouteRepository } from "../../domain/repositories/RouteRepository";
import { RideRepository } from "../../domain/repositories/RideRepository";
import { VehicleRepository } from "../../domain/repositories/VehicleRepository";
import { StopType, RideStatus } from "../../domain/value-objects/Location";
import { RouteStop } from "../../domain/value-objects/RouteStop";

export interface CompleteStopCommand {
    routeId: string;
    stopId: string;
}

export class CompleteStopUseCase {
    constructor(
        private routeRepository: RouteRepository,
        private rideRepository: RideRepository,
        private vehicleRepository: VehicleRepository
    ) { }

    async execute(command: CompleteStopCommand): Promise<RouteStop> {
        // 1. Retrieve the route
        const route = await this.routeRepository.findById(command.routeId);
        if (!route) {
            throw new Error(`Route ${command.routeId} not found`);
        }

        // 2. Complete the stop
        const stop = route.completeStop(command.stopId);

        // 3. Retrieve the ride
        const ride = await this.rideRepository.findById(stop.rideId);
        if (!ride) {
            throw new Error(`Ride ${stop.rideId} not found`);
        }

        // 4. Update ride status based on stop type
        if (stop.type === StopType.PICKUP) {
            ride.updateStatus(RideStatus.IN_TRANSIT);
            console.log(`[UseCase] Picked up ${stop.passengerCount} passenger(s) for ride ${ride.id}`);
        } else if (stop.type === StopType.DROPOFF) {
            ride.complete();
            console.log(`[UseCase] Dropped off ${stop.passengerCount} passenger(s) for ride ${ride.id}`);

            // 5. Update vehicle - remove completed ride
            const vehicle = await this.vehicleRepository.findById(route.vehicleId);
            if (vehicle) {
                vehicle.completeRide(ride.id, ride.passengerCount);
                await this.vehicleRepository.save(vehicle);
                console.log(`[UseCase] Vehicle ${vehicle.id} now serving ${vehicle.assignedRideIds.length} ride(s), ${vehicle.currentPassengerCount}/${vehicle.capacity} passengers`);
            }
        }

        // 6. Save entities
        await this.routeRepository.save(route);
        await this.rideRepository.save(ride);

        return stop;
    }
}
