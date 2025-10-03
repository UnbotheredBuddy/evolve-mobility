# Overview

EVoltRide is an eco-friendly mobility platform that connects passengers with electric vehicle (EV) drivers for sustainable transportation. The application facilitates ride booking, real-time tracking, battery swap management, lease payment handling, and administrative oversight. Built with a modern full-stack architecture, it emphasizes user experience, environmental impact tracking, and efficient fleet management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework & Build System:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR (Hot Module Replacement)
- Wouter for lightweight client-side routing instead of React Router
- TanStack Query (React Query) for server state management and data fetching

**UI Component System:**
- Shadcn UI component library with Radix UI primitives for accessible, headless components
- Tailwind CSS for utility-first styling with custom design tokens
- Component aliases configured via path mapping (`@/components`, `@/lib`, etc.)
- Responsive design with mobile-first approach

**State Management:**
- Context API for user authentication state (UserContext)
- React Query for server state caching and synchronization
- Custom hooks for shared logic (useAuth, useWebSocket, useToast)

**Rationale:** This architecture provides excellent developer experience with TypeScript safety, fast builds with Vite, and a comprehensive UI component system. React Query eliminates the need for complex Redux state management for server data.

## Backend Architecture

**Server Framework:**
- Express.js with TypeScript for type-safe API development
- Custom middleware for request logging and JSON body parsing
- Route registration pattern for modular API endpoints
- WebSocket support via ws library for real-time features

**Authentication & Session Management:**
- Replit Auth with OpenID Connect (OIDC) integration
- Passport.js strategy for authentication flow
- PostgreSQL-backed session storage using connect-pg-simple
- Session cookies with httpOnly and secure flags for security

**Database Layer:**
- Drizzle ORM for type-safe database operations
- Neon serverless PostgreSQL for scalable cloud database
- Schema-first design with Zod validation integration (drizzle-zod)
- Migration support via drizzle-kit

**API Design:**
- RESTful endpoints organized by domain (auth, kyc, rides, payments, etc.)
- Role-based access control (passenger, driver, admin)
- Request validation using Zod schemas
- Consistent error handling and response formatting

**Rationale:** Express provides flexibility and extensive middleware ecosystem. Drizzle ORM offers excellent TypeScript integration without heavy abstraction. Replit Auth simplifies authentication while maintaining security standards.

## Data Storage

**Database Schema:**
- **users**: Core user table with role-based permissions (passenger/driver/admin), KYC status, and payment details
- **vehicles**: Fleet management with battery tracking and driver assignment
- **rides**: Ride lifecycle management (requested → accepted → ongoing → completed)
- **swapStations**: Battery swap infrastructure with real-time slot availability
- **payments**: Transaction records for ride payments
- **leasePayments**: Vehicle lease payment tracking for drivers
- **sessions**: Secure session storage (mandatory for Replit Auth)

**Key Design Decisions:**
- PostgreSQL enums for status fields (rideStatus, kycStatus, etc.) ensuring data integrity
- Timestamps for audit trails (createdAt, updatedAt)
- Decimal types for monetary values to avoid floating-point precision issues
- Foreign key relationships for data consistency

**Rationale:** PostgreSQL provides robust ACID compliance and complex query support. Schema design supports the three-sided marketplace (passengers, drivers, admin) with appropriate access controls.

## External Dependencies

**Database & Infrastructure:**
- Neon Serverless PostgreSQL (`@neondatabase/serverless`) - Cloud-native database with WebSocket support
- connect-pg-simple - PostgreSQL session store for Express sessions

**Authentication:**
- Replit Auth via openid-client - OAuth 2.0/OIDC authentication flow
- Passport.js - Authentication middleware strategy pattern

**Real-time Communication:**
- ws (WebSocket) - Bidirectional communication for live ride tracking and updates
- Custom reconnection logic with exponential backoff

**Form Handling & Validation:**
- React Hook Form with Zod resolver - Type-safe form validation
- drizzle-zod - Auto-generate Zod schemas from Drizzle schema definitions

**Development Tools:**
- Replit-specific plugins for development environment integration
- TypeScript for compile-time type checking
- ESBuild for production bundling

**Rationale:** Dependencies chosen for TypeScript compatibility, performance, and integration with Replit's infrastructure. Minimized bundle size by avoiding heavy frameworks where lighter alternatives suffice (e.g., Wouter vs React Router).