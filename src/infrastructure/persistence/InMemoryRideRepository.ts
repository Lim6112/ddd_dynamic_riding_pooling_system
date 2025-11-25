import { Ride } from "../../domain/entities/Ride";
import { RideRepository } from "../../domain/repositories/RideRepository";

export class InMemoryRideRepository implements RideRepository {
    private rides: Map<string, Ride> = new Map();

    async save(ride: Ride): Promise<void> {
        this.rides.set(ride.id, ride);
        console.log(`[Database] Saved ride ${ride.id}`);
    }

    async findById(id: string): Promise<Ride | null> {
        return this.rides.get(id) || null;
    }
}
