import { Ride } from "../entities/Ride";

export interface RideRepository {
    save(ride: Ride): Promise<void>;
    findById(id: string): Promise<Ride | null>;
}
