# Finance Management Application

## Overview

This is a comprehensive financial management web application designed for small to medium-sized businesses. It provides tools for managing accounts, tracking transactions, generating invoices, and creating financial reports. The application is built with modern web technologies and follows a full-stack architecture pattern.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom design tokens
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite for development and bundling

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Authentication**: Replit Auth integration with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL store
- **API Pattern**: RESTful API with JSON responses

## Key Components

### Database Schema
- **Users**: User profiles and company information
- **Accounts**: Bank accounts, credit cards, cash, and investment accounts
- **Categories**: Transaction categorization (income/expense)
- **Transactions**: Financial transactions with account and category links
- **Invoices**: Client billing and payment tracking
- **Sessions**: Authentication session storage

### Authentication System
- Replit-based OAuth 2.0 authentication
- Session-based user management
- Protected routes with middleware validation
- User profile management with company details

### Financial Management Features
- **Account Management**: Multiple account types (checking, savings, credit, cash, investment)
- **Transaction Tracking**: Income and expense recording with categorization
- **Invoice System**: Client billing with status tracking (draft, pending, paid, overdue)
- **Dashboard Analytics**: Financial summaries, charts, and recent activity
- **Reporting**: Financial reports with date range filtering
- **DRE (Income Statement)**: Complete Brazilian-style Demonstração do Resultado do Exercício with automatic categorization of revenues, costs, and expenses

## Data Flow

1. **Authentication Flow**: Users authenticate via Replit OAuth, sessions stored in PostgreSQL
2. **Data Operations**: Frontend makes API calls to Express backend
3. **Database Queries**: Drizzle ORM handles PostgreSQL interactions
4. **State Management**: TanStack Query manages API data caching and synchronization
5. **UI Updates**: React components re-render based on query state changes

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Database ORM and query builder
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Headless UI component primitives
- **zod**: Schema validation for forms and API
- **date-fns**: Date manipulation and formatting

### Development Tools
- **TypeScript**: Type safety across the application
- **Vite**: Fast development server and build tool
- **ESBuild**: Backend bundling for production
- **Tailwind CSS**: Utility-first styling framework

## Deployment Strategy

### Development Environment
- Vite development server for frontend hot reloading
- Node.js with tsx for backend development
- PostgreSQL database (likely Neon serverless)
- Environment variables for database connection and auth secrets

### Production Build
- Frontend: Vite builds static assets to `dist/public`
- Backend: ESBuild bundles server code to `dist/index.js`
- Single deployment artifact with both frontend and backend
- Database migrations handled via Drizzle Kit

### Environment Configuration
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key
- `ISSUER_URL`: OAuth provider URL (defaults to Replit)
- `REPL_ID`: Replit environment identifier

The application follows a monorepo structure with shared TypeScript schemas between frontend and backend, ensuring type safety across the entire stack. The architecture supports scalability through its modular component design and efficient data fetching patterns.