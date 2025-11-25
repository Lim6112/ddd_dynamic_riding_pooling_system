import { Vehicle } from "../entities/Ride";

export interface VehicleRepository {
    save(vehicle: Vehicle): Promise<void>;
    findById(id: string): Promise<Vehicle | null>;
    findAvailableVehicles(minCapacity: number): Promise<Vehicle[]>;
}
