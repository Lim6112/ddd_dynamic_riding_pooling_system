import { Ride } from "../../domain/entities/Ride";
import { Route } from "../../domain/entities/Route";
import { RideRepository } from "../../domain/repositories/RideRepository";
import { VehicleRepository } from "../../domain/repositories/VehicleRepository";
import { RouteRepository } from "../../domain/repositories/RouteRepository";
import { RideStatus } from "../../domain/value-objects/Location";

export interface AssignVehicleCommand {
    rideId: string;
    vehicleId?: string; // Optional: auto-select if not provided
}

export class AssignVehicleToRideUseCase {
    constructor(
        private rideRepository: RideRepository,
        private vehicleRepository: VehicleRepository,
        private routeRepository: RouteRepository
    ) { }

    async execute(command: AssignVehicleCommand): Promise<{ ride: Ride; route: Route }> {
        // 1. Retrieve the ride
        const ride = await this.rideRepository.findById(command.rideId);
        if (!ride) {
            throw new Error(`Ride ${command.rideId} not found`);
        }

        if (ride.status !== RideStatus.REQUESTED) {
            throw new Error(`Ride ${command.rideId} is not in REQUESTED status`);
        }

        // 2. Find or select vehicle
        let vehicle;
        if (command.vehicleId) {
            vehicle = await this.vehicleRepository.findById(command.vehicleId);
            if (!vehicle) {
                throw new Error(`Vehicle ${command.vehicleId} not found`);
            }
        } else {
            // Auto-select: find first available vehicle with enough capacity
            const availableVehicles = await this.vehicleRepository.findAvailableVehicles(ride.passengerCount);
            if (availableVehicles.length === 0) {
                throw new Error(`No available vehicles found for ${ride.passengerCount} passengers`);
            }
            vehicle = availableVehicles[0];
        }

        // 3. Check if vehicle can accept the ride
        if (!vehicle.canAcceptRide(ride.passengerCount)) {
            throw new Error(
                `Vehicle ${vehicle.id} cannot accept ${ride.passengerCount} passengers. ` +
                `Current: ${vehicle.currentPassengerCount}/${vehicle.capacity}`
            );
        }

        // 4. Get or create route for the vehicle
        let route = await this.routeRepository.findByVehicleId(vehicle.id);
        if (!route) {
            const { randomUUID } = await import("crypto");
            route = new Route(randomUUID(), vehicle.id);
        }

        // 5. Add pickup and dropoff stops to the route
        route.addPickup(ride.id, ride.pickupLocation, ride.passengerCount);
        route.addDropoff(ride.id, ride.dropoffLocation, ride.passengerCount);

        // 6. Optimize the route
        route.optimizeRoute(vehicle.location);

        // 7. Assign vehicle to ride
        vehicle.acceptRide(ride.id, ride.passengerCount);
        vehicle.isAvailable = false;

        // 8. Update ride
        ride.vehicleId = vehicle.id;
        ride.status = RideStatus.VEHICLE_ASSIGNED;

        // Track pooled rides
        ride.pooledWith = vehicle.assignedRideIds.filter(id => id !== ride.id);

        // 9. Calculate price (apply discount for pooling)
        const basePrice = ride.price || { amount: 100, currency: "USD" } as any;
        let finalPrice = basePrice.amount;

        // Apply 20% discount for 4 or more passengers
        if (ride.passengerCount >= 4) {
            finalPrice *= 0.8;
        }

        // Apply additional 10% discount if pooled with other rides
        if (ride.pooledWith.length > 0) {
            finalPrice *= 0.9;
        }

        ride.price = { amount: finalPrice, currency: basePrice.currency } as any;

        // 10. Save all entities
        await this.vehicleRepository.save(vehicle);
        await this.routeRepository.save(route);
        await this.rideRepository.save(ride);

        console.log(`[UseCase] Assigned vehicle ${vehicle.id} to ride ${ride.id}`);
        console.log(`[UseCase] Vehicle now serving ${vehicle.assignedRideIds.length} ride(s), ${vehicle.currentPassengerCount}/${vehicle.capacity} passengers`);

        return { ride, route };
    }
}
