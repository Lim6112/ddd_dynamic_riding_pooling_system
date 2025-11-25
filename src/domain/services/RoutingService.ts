import { Location } from "../value-objects/Location";
import { RouteStop } from "../value-objects/RouteStop";

export interface RoutingService {
    calculateDistance(from: Location, to: Location): Promise<number>;
    optimizeStops(stops: RouteStop[], currentLocation: Location): Promise<RouteStop[]>;
    estimateArrivalTime(currentLocation: Location, destination: Location): Promise<Date>;
}
