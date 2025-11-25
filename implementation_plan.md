# Dynamic Ride-Pooling System Implementation

This implementation plan documents the evolution of a Mobility on Demand (MOD) system from a simple ride-hailing service to a dynamic ride-pooling system with vehicle-centric routing, capacity management, and automatic route optimization.

## Overview

The system was refactored to support:
- **Vehicle-centric model**: Changed from driver-centric to vehicle-centric assignment
- **Dynamic ride pooling**: Multiple passengers sharing the same vehicle
- **Route optimization**: Automatic route re-calculation when new rides are added
- **Capacity management**: Real-time tracking of vehicle passenger counts
- **Pricing discounts**: Group discounts (4+ passengers) and pooling discounts (10% off)
- **Granular status tracking**: Detailed ride and stop status management

## Proposed Changes

### Domain Layer

#### [MODIFY] [Ride.ts](file:///Users/nixos/workspace/DDD/soc-example/src/domain/entities/Ride.ts)

**Changes:**
- Refactored from `assignDriver` to `assignVehicle` to support vehicle-centric model
- Added `pooledWith` array to track other rides sharing the same vehicle
- Added `passengerCount` field to support group rides
- Implemented pricing logic with 20% discount for 4+ passengers
- Added `updateStatus` method for granular status management

**Key Features:**
- `assignVehicle(vehicleId, basePrice)`: Assigns vehicle and calculates discounted price
- `complete()`: Marks ride as completed with status validation
- `updateStatus(newStatus)`: Updates ride status through lifecycle

---

#### [NEW] [Route.ts](file:///Users/nixos/workspace/DDD/soc-example/src/domain/entities/Route.ts)

**Purpose:** Manages the sequence of stops for a vehicle's journey

**Key Features:**
- `addPickup(rideId, location, passengerCount)`: Adds pickup stop to route
- `addDropoff(rideId, location, passengerCount)`: Adds dropoff stop to route
- `optimizeRoute(currentLocation)`: Re-optimizes stop order using nearest-neighbor algorithm
- `completeStop(stopId)`: Marks a stop as completed
- `getNextStop()`: Returns the next pending stop
- `getPendingStops()`: Returns all pending stops

**Optimization Strategy:**
- Separates pending and completed stops
- Groups stops by ride to ensure pickup before dropoff
- Uses nearest-neighbor algorithm for efficient routing
- Prioritizes all pickups before dropoffs

---

#### [NEW] [RouteStop.ts](file:///Users/nixos/workspace/DDD/soc-example/src/domain/value-objects/RouteStop.ts)

**Purpose:** Represents a single stop in a route (pickup or dropoff)

**Fields:**
- `id`: Unique stop identifier
- `rideId`: Associated ride
- `location`: Geographic coordinates
- `type`: PICKUP or DROPOFF
- `passengerCount`: Number of passengers at this stop
- `status`: PENDING, IN_PROGRESS, or COMPLETED
- `estimatedArrival`: Planned arrival time
- `actualArrival`: Actual arrival time

---

#### [MODIFY] [Vehicle.ts](file:///Users/nixos/workspace/DDD/soc-example/src/domain/entities/Ride.ts)

**Changes:**
- Added `assignedRideIds` array to track multiple concurrent rides
- Added `currentPassengerCount` to track real-time capacity usage
- Implemented `canAcceptRide(passengerCount)`: Checks if vehicle has capacity
- Implemented `acceptRide(rideId, passengerCount)`: Adds ride and updates passenger count
- Implemented `completeRide(rideId, passengerCount)`: Removes ride and frees capacity

---

#### [MODIFY] [Location.ts](file:///Users/nixos/workspace/DDD/soc-example/src/domain/value-objects/Location.ts)

**Added Enums:**
- `RideStatus`: REQUESTED, VEHICLE_ASSIGNED, PICKUP_IN_PROGRESS, IN_TRANSIT, DROPOFF_IN_PROGRESS, COMPLETED, CANCELLED
- `StopType`: PICKUP, DROPOFF
- `StopStatus`: PENDING, IN_PROGRESS, COMPLETED
- `RouteStatus`: ACTIVE, COMPLETED, CANCELLED

---

### Application Layer

#### [MODIFY] [AssignVehicleToRideUseCase.ts](file:///Users/nixos/workspace/DDD/soc-example/src/application/use-cases/AssignVehicleToRideUseCase.ts)

**Purpose:** Orchestrates vehicle assignment with dynamic pooling

**Process:**
1. Retrieve ride and validate status
2. Find or auto-select vehicle with sufficient capacity
3. Check vehicle capacity constraints
4. Get or create route for vehicle
5. Add pickup and dropoff stops to route
6. Optimize route with new stops
7. Update vehicle (accept ride, update capacity)
8. Update ride (assign vehicle, track pooled rides)
9. Calculate price with discounts (4+ passengers: 20% off, pooling: 10% off)
10. Save all entities

**Key Logic:**
- Auto-selection finds first available vehicle with capacity
- Supports both manual and automatic vehicle selection
- Applies cumulative discounts for groups and pooling
- Tracks which rides are pooled together

---

#### [NEW] [CompleteStopUseCase.ts](file:///Users/nixos/workspace/DDD/soc-example/src/application/use-cases/CompleteStopUseCase.ts)

**Purpose:** Handles stop completion and updates ride/vehicle state

**Process:**
1. Retrieve route and complete the stop
2. Retrieve associated ride
3. Update ride status based on stop type:
   - PICKUP → IN_TRANSIT
   - DROPOFF → COMPLETED
4. For dropoffs: Update vehicle to free capacity
5. Save all entities

---

### Infrastructure Layer

#### [NEW] [InMemoryRouteRepository.ts](file:///Users/nixos/workspace/DDD/soc-example/src/infrastructure/persistence/InMemoryRouteRepository.ts)

**Purpose:** In-memory storage for routes

**Methods:**
- `save(route)`: Persists route
- `findById(id)`: Retrieves route by ID
- `findByVehicleId(vehicleId)`: Retrieves active route for vehicle
- `findAll()`: Returns all routes

---

#### [MODIFY] [InMemoryVehicleRepository.ts](file:///Users/nixos/workspace/DDD/soc-example/src/infrastructure/persistence/InMemoryVehicleRepository.ts)

**Added Method:**
- `findAvailableVehicles(passengerCount)`: Returns vehicles with sufficient capacity

---

### Demo Application

#### [MODIFY] [index.ts](file:///Users/nixos/workspace/DDD/soc-example/src/index.ts)

**Purpose:** Comprehensive demonstration of dynamic ride-pooling

**Demo Flow:**
1. Create a bus with 10-passenger capacity
2. Create 3 ride requests (2, 3, and 1 passengers)
3. Assign all rides to the same vehicle (dynamic pooling)
4. Display optimized route with all stops
5. Simulate route execution (complete each stop)
6. Show final summary with all ride statuses

**Demonstrates:**
- Vehicle capacity management (6/10 passengers)
- Dynamic route optimization as rides are added
- Pooling discounts applied automatically
- Granular status updates (REQUESTED → VEHICLE_ASSIGNED → IN_TRANSIT → COMPLETED)
- Real-time passenger count tracking

## Verification Plan

### Automated Tests

Run the demo application to verify the complete flow:

```bash
npm install
npx ts-node src/index.ts
```

**Expected Output:**
- Vehicle creation with capacity tracking
- 3 ride requests created successfully
- All rides assigned to same vehicle with pooling discounts
- Route optimized to 6 stops (3 pickups, 3 dropoffs)
- Stops completed in order with status updates
- Final state: all rides COMPLETED, vehicle available, 0 passengers

### Manual Verification

**Verify Key Features:**
1. ✅ Vehicle capacity constraints enforced
2. ✅ Route optimization (pickups before dropoffs)
3. ✅ Pricing discounts (20% for groups, 10% for pooling)
4. ✅ Status transitions (REQUESTED → VEHICLE_ASSIGNED → IN_TRANSIT → COMPLETED)
5. ✅ Passenger count tracking (increases on pickup, decreases on dropoff)
6. ✅ Vehicle availability (busy during rides, available when complete)

**Edge Cases to Test:**
- Attempting to assign more passengers than vehicle capacity
- Completing stops out of order
- Multiple vehicles with different capacities
- Route optimization with varying passenger counts
