import { Vehicle } from "../../domain/entities/Ride";
import { VehicleRepository } from "../../domain/repositories/VehicleRepository";

export class InMemoryVehicleRepository implements VehicleRepository {
    private vehicles: Map<string, Vehicle> = new Map();

    async save(vehicle: Vehicle): Promise<void> {
        this.vehicles.set(vehicle.id, vehicle);
        console.log(`[Database] Saved vehicle ${vehicle.id}`);
    }

    async findById(id: string): Promise<Vehicle | null> {
        return this.vehicles.get(id) || null;
    }

    async findAvailableVehicles(minCapacity: number): Promise<Vehicle[]> {
        return Array.from(this.vehicles.values()).filter(
            v => v.currentPassengerCount + minCapacity <= v.capacity
        );
    }
}
