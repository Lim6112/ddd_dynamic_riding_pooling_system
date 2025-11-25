# Ride-Pooling Visualization - DDD Example

An **interactive ride-pooling visualization** demonstrating **Domain-Driven Design (DDD)** principles and **Separation of Concerns (SoC)** through a premium, animated web application.

![Ride-Pooling Visualization](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

---

## 🎯 Overview

This project showcases a **clean architecture** approach to building interactive visualizations. It simulates a ride-pooling service where a single vehicle picks up and drops off multiple passengers, demonstrating real-time status updates and smooth animations.

### Key Features

- ✨ **Premium Dark-Mode UI** with glassmorphism effects
- 🗺️ **Interactive SVG Map** with real-time vehicle tracking
- 🚗 **Animated Vehicle Movement** through 6 stops (3 pickups, 3 dropoffs)
- 📊 **Real-Time Status Updates** for all rides
- 🎨 **Smooth Micro-Animations** and transitions
- 🏗️ **Clean DDD Architecture** with proper layer separation

---

## 🏛️ Architecture

The project follows a **4-layer Domain-Driven Design** architecture:

```
src/
├── domain/              # Core business logic (framework-agnostic)
│   ├── entities/        # Business entities (Ride, Vehicle, Location)
│   ├── value-objects/   # Immutable value objects (RouteStop, Coordinates)
│   ├── services/        # Domain services (RoutingService)
│   └── repositories/    # Repository interfaces (RouteRepository)
│
├── application/         # Use cases and orchestration
│   └── RidePoolingService.ts
│
└── infrastructure/      # External concerns (UI, persistence)
    └── RidePoolingVisualizer.ts
```

### Layer Responsibilities

| Layer | Responsibility | Dependencies |
|-------|---------------|--------------|
| **Domain** | Core business logic, entities, and rules | None (pure TypeScript) |
| **Application** | Use cases, orchestration, and workflows | Domain layer only |
| **Infrastructure** | Visualization, rendering, and external I/O | Application + Domain |
| **Presentation** | User interface and interaction | Infrastructure layer |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd soc-example

# Install dependencies
npm install
```

### Running the Application

```bash
# Start the development server
npm run dev
```

The application will be available at **http://localhost:5173**

### Building for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

---

## 🎮 How to Use

1. **Open the application** in your browser at `http://localhost:5173`
2. **Click the "▶ START" button** to begin the animation
3. **Watch the simulation** as the vehicle:
   - Picks up Alice from Downtown (2s)
   - Picks up Bob from Tech Park (4s)
   - Picks up Charlie from University (6s)
   - Drops off Alice at Airport (8s)
   - Drops off Bob at Mall (10s)
   - Drops off Charlie at Beach (12s)
4. **Click "RESET"** to replay the animation

---

## 📁 Project Structure

```
soc-example/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── Location.ts          # Location entity
│   │   │   ├── Ride.ts              # Ride entity with status
│   │   │   ├── Route.ts             # Route entity
│   │   │   └── Vehicle.ts           # Vehicle entity
│   │   ├── value-objects/
│   │   │   ├── Coordinates.ts       # Immutable coordinates
│   │   │   └── RouteStop.ts         # Route stop value object
│   │   ├── services/
│   │   │   └── RoutingService.ts    # Route calculation logic
│   │   ├── repositories/
│   │   │   └── RouteRepository.ts   # Route data access
│   │   └── RidePoolingDomain.ts     # Domain aggregator
│   ├── application/
│   │   └── RidePoolingService.ts    # Application use cases
│   └── infrastructure/
│       └── RidePoolingVisualizer.ts # Visualization engine
├── index.html                        # Main HTML entry point
├── style.css                         # Premium styling
├── main.ts                           # Application bootstrap
└── README.md                         # This file
```

---

## 🎨 Design Highlights

### Visual Excellence

- **Modern Color Palette**: Curated HSL colors with vibrant gradients
- **Glassmorphism**: Frosted glass effects with backdrop blur
- **Micro-Animations**: Smooth transitions and hover effects
- **Typography**: Inter font family for premium feel
- **Responsive Design**: Adapts to different screen sizes

### Technical Excellence

- **Type Safety**: Full TypeScript implementation
- **Clean Code**: Clear separation of concerns
- **Performance**: 60fps animations using CSS transforms
- **No Dependencies**: Pure TypeScript/JavaScript (except Vite for bundling)
- **Maintainable**: Well-documented, modular architecture

---

## 🧪 Testing

The architecture makes testing straightforward:

```typescript
// Domain layer is pure TypeScript - easy to unit test
import { Ride, RideStatus } from './domain/entities/Ride';

test('ride status transitions', () => {
  const ride = new Ride('1', 'Alice', pickup, dropoff);
  expect(ride.status).toBe(RideStatus.PENDING);
  
  ride.markAsPickedUp();
  expect(ride.status).toBe(RideStatus.PICKED_UP);
  
  ride.markAsCompleted();
  expect(ride.status).toBe(RideStatus.COMPLETED);
});
```

---

## 🔧 Configuration

### Customizing the Simulation

Edit `main.ts` to customize rides, locations, or timing:

```typescript
// Add more rides
service.addRide('ride-4', 'David', 'Mall', 'Airport');

// Adjust animation speed (in milliseconds)
const ANIMATION_DURATION = 10000; // 10 seconds
```

### Styling

Modify `style.css` to customize colors, fonts, or animations:

```css
:root {
  --primary-color: 220 90% 56%;    /* Adjust primary color */
  --animation-speed: 0.3s;          /* Adjust transition speed */
}
```

---

## 📚 Learning Resources

### Domain-Driven Design

- [Domain-Driven Design by Eric Evans](https://www.domainlanguage.com/ddd/)
- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

### TypeScript

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)

---

## 🤝 Contributing

Contributions are welcome! Here are some ideas for enhancements:

- [ ] Add multiple vehicles
- [ ] Implement real-time route optimization
- [ ] Add cost calculation
- [ ] Support dynamic ride requests
- [ ] Add unit tests
- [ ] Implement different routing algorithms
- [ ] Add ride history tracking
- [ ] Support different map layouts

---

## 📄 License

MIT License - feel free to use this project for learning and reference.

---

## 🙏 Acknowledgments

Built to demonstrate clean architecture principles and modern web development best practices.

**Technologies Used:**
- TypeScript
- Vite
- SVG for graphics
- CSS3 for animations
- HTML5

---

## 📞 Support

For questions or issues, please open an issue in the repository.

---

**Happy Coding! 🚀**
