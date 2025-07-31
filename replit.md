# replit.md

## Overview

This is a full-stack real estate application built with React (TypeScript), Express.js, and PostgreSQL. The application provides a comprehensive platform for property management, agent profiles, appointment scheduling, and property inquiries. It features both public property browsing and authenticated user dashboards with role-based functionality for regular users and real estate agents.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state management
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite for development and building
- **UI Components**: Radix UI primitives with custom styling

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit's OpenID Connect (OIDC) authentication system
- **Session Management**: Express sessions with PostgreSQL store
- **API Design**: RESTful API with JSON responses

### Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` for type-safe sharing between frontend and backend
- **Migration Strategy**: Drizzle Kit for schema migrations
- **Connection**: Neon serverless PostgreSQL with connection pooling

## Key Components

### Authentication System
- **Provider**: Replit Auth with OIDC
- **Session Storage**: PostgreSQL-backed sessions
- **User Management**: Automatic user creation/updates on login
- **Authorization**: Role-based access control (regular users vs agents)

### Property Management
- **CRUD Operations**: Full property lifecycle management
- **Search & Filtering**: Advanced property search with multiple criteria
- **Media Support**: Image gallery support for properties
- **Featured Properties**: Special highlighting system for premium listings

### Agent System
- **Agent Profiles**: Detailed agent information with specialties and ratings
- **Performance Tracking**: Sales count and rating metrics
- **Property Assignment**: Agent-to-property relationships

### Appointment System
- **Scheduling**: Property viewing appointments with agents
- **Types**: Support for different appointment types (viewing, consultation, etc.)
- **Client Management**: Contact information collection for non-registered users

### Inquiry System
- **Contact Forms**: General and property-specific inquiry forms
- **Lead Management**: Structured inquiry data for follow-up

## Data Flow

### Authentication Flow
1. User visits the application
2. If not authenticated, redirected to Replit Auth
3. OIDC flow completes and user data is stored/updated
4. Session established with PostgreSQL-backed storage
5. Frontend receives user context via `/api/auth/user`

### Property Browsing Flow
1. Public users can browse properties without authentication
2. Search and filtering applied via query parameters
3. Property details accessible to all users
4. Contact forms available for inquiries

### Dashboard Flow
1. Authenticated users access personalized dashboard
2. Property management features available to agents
3. Appointment viewing for relevant users
4. CRUD operations protected by authentication middleware

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations
- **express**: Web server framework
- **react**: Frontend framework
- **@tanstack/react-query**: Server state management
- **wouter**: Client-side routing

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon library
- **class-variance-authority**: Type-safe variant styles

### Authentication Dependencies
- **openid-client**: OIDC authentication handling
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

## Deployment Strategy

### Development Environment
- **Server**: Express with hot reload via tsx
- **Client**: Vite development server with HMR
- **Database**: Neon PostgreSQL serverless
- **Build Tool**: ESBuild for server bundling, Vite for client

### Production Build
- **Client Build**: Vite builds to `dist/public`
- **Server Build**: ESBuild bundles server to `dist/index.js`
- **Static Assets**: Served from built client directory
- **Environment**: Node.js with PostgreSQL connection

### Configuration Requirements
- **DATABASE_URL**: PostgreSQL connection string (auto-provisioned on Replit)
- **SESSION_SECRET**: Secure session encryption key
- **REPLIT_DOMAINS**: Allowed domains for OIDC
- **ISSUER_URL**: OIDC issuer endpoint (defaults to Replit)
- **REPL_ID**: Replit environment identifier

### File Structure
- **client/**: React frontend application
- **server/**: Express backend application  
- **shared/**: Common TypeScript types and schemas
- **migrations/**: Database migration files
- **dist/**: Production build output

The application uses a monorepo structure with clear separation between frontend, backend, and shared code, enabling type safety across the full stack while maintaining development efficiency.