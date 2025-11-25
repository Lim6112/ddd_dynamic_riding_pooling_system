import { Route } from "../../domain/entities/Route";
import { RouteRepository } from "../../domain/repositories/RouteRepository";
import { RouteStatus } from "../../domain/value-objects/Location";

export class InMemoryRouteRepository implements RouteRepository {
    private routes: Map<string, Route> = new Map();

    async save(route: Route): Promise<void> {
        this.routes.set(route.id, route);
        console.log(`[Database] Saved route ${route.id}`);
    }

    async findById(id: string): Promise<Route | null> {
        return this.routes.get(id) || null;
    }

    async findByVehicleId(vehicleId: string): Promise<Route | null> {
        return Array.from(this.routes.values()).find(
            r => r.vehicleId === vehicleId && r.status === RouteStatus.ACTIVE
        ) || null;
    }

    async findActiveRoutes(): Promise<Route[]> {
        return Array.from(this.routes.values()).filter(
            r => r.status === RouteStatus.ACTIVE
        );
    }
}
