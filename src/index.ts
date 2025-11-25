import { RequestRideUseCase } from "./application/use-cases/RequestRideUseCase";
import { AssignVehicleToRideUseCase } from "./application/use-cases/AssignVehicleToRideUseCase";
import { CompleteStopUseCase } from "./application/use-cases/CompleteStopUseCase";
import { InMemoryRideRepository } from "./infrastructure/persistence/InMemoryRideRepository";
import { InMemoryVehicleRepository } from "./infrastructure/persistence/InMemoryVehicleRepository";
import { InMemoryRouteRepository } from "./infrastructure/persistence/InMemoryRouteRepository";
import { MockRoutingService } from "./infrastructure/services/MockRoutingService";
import { Vehicle } from "./domain/entities/Ride";
import { Location } from "./domain/value-objects/Location";

async function main() {
    console.log("=".repeat(80));
    console.log("DYNAMIC RIDE POOLING SYSTEM DEMO");
    console.log("=".repeat(80));

    // 1. Setup Infrastructure
    const rideRepository = new InMemoryRideRepository();
    const vehicleRepository = new InMemoryVehicleRepository();
    const routeRepository = new InMemoryRouteRepository();
    const routingService = new MockRoutingService();

    // 2. Setup Application Use Cases
    const requestRideUseCase = new RequestRideUseCase(rideRepository);
    const assignVehicleUseCase = new AssignVehicleToRideUseCase(
        rideRepository,
        vehicleRepository,
        routeRepository
    );
    const completeStopUseCase = new CompleteStopUseCase(
        routeRepository,
        rideRepository,
        vehicleRepository
    );

    // 3. Create a Vehicle (Bus)
    console.log("\n" + "─".repeat(80));
    console.log("📍 CREATING VEHICLE");
    console.log("─".repeat(80));

    const bus = new Vehicle(
        "bus-001",
        "Bus",
        10, // capacity: 10 passengers
        new Location(37.7700, -122.4150), // Starting location
        true
    );
    await vehicleRepository.save(bus);
    console.log(`✓ Created ${bus.type} ${bus.id} with capacity ${bus.capacity}`);
    console.log(`  Location: ${bus.location.toString()}`);

    // 4. Create Multiple Ride Requests
    console.log("\n" + "─".repeat(80));
    console.log("🚗 CREATING RIDE REQUESTS");
    console.log("─".repeat(80));

    const ride1 = await requestRideUseCase.execute({
        passengerId: "passenger-alice",
        pickupLat: 37.7749,
        pickupLon: -122.4194,
        dropoffLat: 37.7849,
        dropoffLon: -122.4094,
        passengerCount: 2
    });
    console.log(`✓ Ride 1: ${ride1.id.substring(0, 8)}... - Alice (2 passengers)`);
    console.log(`  Pickup: ${ride1.pickupLocation.toString()}`);
    console.log(`  Dropoff: ${ride1.dropoffLocation.toString()}`);

    const ride2 = await requestRideUseCase.execute({
        passengerId: "passenger-bob",
        pickupLat: 37.7650,
        pickupLon: -122.4100,
        dropoffLat: 37.7950,
        dropoffLon: -122.4200,
        passengerCount: 3
    });
    console.log(`✓ Ride 2: ${ride2.id.substring(0, 8)}... - Bob (3 passengers)`);
    console.log(`  Pickup: ${ride2.pickupLocation.toString()}`);
    console.log(`  Dropoff: ${ride2.dropoffLocation.toString()}`);

    const ride3 = await requestRideUseCase.execute({
        passengerId: "passenger-charlie",
        pickupLat: 37.7700,
        pickupLon: -122.4150,
        dropoffLat: 37.7800,
        dropoffLon: -122.4050,
        passengerCount: 1
    });
    console.log(`✓ Ride 3: ${ride3.id.substring(0, 8)}... - Charlie (1 passenger)`);
    console.log(`  Pickup: ${ride3.pickupLocation.toString()}`);
    console.log(`  Dropoff: ${ride3.dropoffLocation.toString()}`);

    // 5. Assign Rides to Vehicle (Dynamic Pooling)
    console.log("\n" + "─".repeat(80));
    console.log("🔄 ASSIGNING RIDES TO VEHICLE (DYNAMIC POOLING)");
    console.log("─".repeat(80));

    // Assign Ride 1
    const { ride: assignedRide1, route: route1 } = await assignVehicleUseCase.execute({
        rideId: ride1.id,
        vehicleId: bus.id
    });
    console.log(`\n✓ Assigned Ride 1 to ${bus.id}`);
    console.log(`  Status: ${assignedRide1.status}`);
    console.log(`  Price: $${assignedRide1.price?.amount} ${assignedRide1.price?.currency}`);
    console.log(`  Pooled with: ${assignedRide1.pooledWith.length} other ride(s)`);
    console.log(`  Route has ${route1.stops.length} stops`);

    // Assign Ride 2 (Dynamic Re-routing)
    const { ride: assignedRide2, route: route2 } = await assignVehicleUseCase.execute({
        rideId: ride2.id,
        vehicleId: bus.id
    });
    console.log(`\n✓ Assigned Ride 2 to ${bus.id} (DYNAMIC RE-ROUTING)`);
    console.log(`  Status: ${assignedRide2.status}`);
    console.log(`  Price: $${assignedRide2.price?.amount} ${assignedRide2.price?.currency} (10% pooling discount applied!)`);
    console.log(`  Pooled with: ${assignedRide2.pooledWith.length} other ride(s)`);
    console.log(`  Route optimized to ${route2.stops.length} stops`);

    // Assign Ride 3 (More Dynamic Re-routing)
    const { ride: assignedRide3, route: route3 } = await assignVehicleUseCase.execute({
        rideId: ride3.id,
        vehicleId: bus.id
    });
    console.log(`\n✓ Assigned Ride 3 to ${bus.id} (DYNAMIC RE-ROUTING)`);
    console.log(`  Status: ${assignedRide3.status}`);
    console.log(`  Price: $${assignedRide3.price?.amount} ${assignedRide3.price?.currency} (10% pooling discount applied!)`);
    console.log(`  Pooled with: ${assignedRide3.pooledWith.length} other ride(s)`);
    console.log(`  Route optimized to ${route3.stops.length} stops`);

    // 6. Display Optimized Route
    console.log("\n" + "─".repeat(80));
    console.log("🗺️  OPTIMIZED ROUTE");
    console.log("─".repeat(80));
    console.log(`Vehicle: ${bus.id}`);
    console.log(`Passengers: ${bus.currentPassengerCount}/${bus.capacity}`);
    console.log(`Total Stops: ${route3.stops.length}\n`);

    route3.stops.forEach((stop, index) => {
        const rideShortId = stop.rideId.substring(0, 8);
        console.log(`${index + 1}. ${stop.type} - Ride ${rideShortId}... at ${stop.location.toString()}`);
        console.log(`   Passengers: ${stop.type === "PICKUP" ? "+" : "-"}${stop.passengerCount}`);
        console.log(`   Status: ${stop.status}`);
    });

    // 7. Simulate Route Execution
    console.log("\n" + "─".repeat(80));
    console.log("🚌 SIMULATING ROUTE EXECUTION");
    console.log("─".repeat(80));

    for (let i = 0; i < route3.stops.length; i++) {
        const stop = route3.stops[i];
        console.log(`\n➤ Stop ${i + 1}/${route3.stops.length}: ${stop.type} for Ride ${stop.rideId.substring(0, 8)}...`);

        await completeStopUseCase.execute({
            routeId: route3.id,
            stopId: stop.id
        });

        // Refresh vehicle state
        const updatedVehicle = await vehicleRepository.findById(bus.id);
        if (updatedVehicle) {
            console.log(`  Vehicle passengers: ${updatedVehicle.currentPassengerCount}/${updatedVehicle.capacity}`);
            console.log(`  Active rides: ${updatedVehicle.assignedRideIds.length}`);
        }
    }

    // 8. Final Summary
    console.log("\n" + "═".repeat(80));
    console.log("📊 FINAL SUMMARY");
    console.log("═".repeat(80));

    const finalVehicle = await vehicleRepository.findById(bus.id);
    const finalRoute = await routeRepository.findById(route3.id);

    console.log(`\n✓ All stops completed!`);
    console.log(`  Route Status: ${finalRoute?.status}`);
    console.log(`  Vehicle Status: ${finalVehicle?.isAvailable ? "Available" : "Busy"}`);
    console.log(`  Current Passengers: ${finalVehicle?.currentPassengerCount}/${finalVehicle?.capacity}`);
    console.log(`  Active Rides: ${finalVehicle?.assignedRideIds.length}`);

    const finalRide1 = await rideRepository.findById(ride1.id);
    const finalRide2 = await rideRepository.findById(ride2.id);
    const finalRide3 = await rideRepository.findById(ride3.id);

    console.log(`\n  Ride 1 Status: ${finalRide1?.status}`);
    console.log(`  Ride 2 Status: ${finalRide2?.status}`);
    console.log(`  Ride 3 Status: ${finalRide3?.status}`);

    console.log("\n" + "═".repeat(80));
    console.log("✨ DEMO COMPLETE - Dynamic Ride Pooling System Working!");
    console.log("═".repeat(80));
}

main().catch(error => {
    console.error("Error running demo:", error);
    process.exit(1);
});
