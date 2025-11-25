import { Route } from "../entities/Route";

export interface RouteRepository {
    save(route: Route): Promise<void>;
    findById(id: string): Promise<Route | null>;
    findByVehicleId(vehicleId: string): Promise<Route | null>;
    findActiveRoutes(): Promise<Route[]>;
}
