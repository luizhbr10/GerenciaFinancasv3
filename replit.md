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
- **Users**: User profiles with email, password, names, company info, and phone
- **Accounts**: Bank accounts, credit cards, cash, and investment accounts
- **Categories**: Transaction categorization (income/expense)
- **Transactions**: Financial transactions with account and category links
- **Invoices**: Client billing and payment tracking
- **User_Sessions**: Authentication session storage in memory

### Authentication System
- Internal authentication system with email/password
- Session-based user management with MemoryStore
- Protected routes with requireAuth middleware validation
- User profile management with company details and phone
- Password hashing with bcrypt and salt

### Financial Management Features
- **Account Management**: Multiple account types (checking, savings, credit, cash, investment)
- **Transaction Tracking**: Income and expense recording with categorization
- **Invoice System**: Client billing with status tracking (draft, pending, paid, overdue)
- **Dashboard Analytics**: Financial summaries, charts, and recent activity
- **Reporting**: Financial reports with date range filtering
- **DRE (Income Statement)**: Complete Brazilian-style Demonstração do Resultado do Exercício with automatic categorization of revenues, costs, and expenses

## Data Flow

1. **Authentication Flow**: Users register/login with email/password, sessions stored in memory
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
- `SESSION_SECRET`: Session encryption key for internal auth system

## Recent Changes

### January 31, 2025 - Internal Authentication System Implementation
- **Major Architecture Change**: Replaced Replit OAuth with internal email/password authentication
- **Database Updates**: Added password and phone columns to users table
- **Session Management**: Switched to MemoryStore for session storage to avoid PostgreSQL conflicts
- **User Interface**: Created professional auth page with login and registration forms
- **Security**: Implemented bcrypt password hashing with salt for secure authentication
- **API Routes**: Updated all protected routes to use requireAuth middleware
- **User Confirmation**: System tested and approved by user

### January 31, 2025 - AI Analysis Integration and Bug Fixes
- **Removed Fina Sidebar**: Eliminated the sidebar assistant per user feedback
- **New AI Analysis Page**: Created dedicated "Análise IA" screen with professional tabbed interface
- **OpenAI Integration**: Implemented comprehensive AI financial analysis with insights, trends, and recommendations
- **Login Bug Fix**: Corrected queryClient import to fix authentication redirect issues
- **SelectItem Errors Fixed**: Resolved all empty value props in Select components across the application
- **Navigation Update**: Added AI Analysis to sidebar menu with Brain icon
- **User Experience**: Login now properly redirects to dashboard after successful authentication

### January 31, 2025 - Bank Statement Upload with AI Processing
- **New Feature**: Added comprehensive bank statement upload functionality to transactions page
- **AI Processing**: Implemented OpenAI-powered transaction extraction from PDF, Excel, CSV, and OFX files
- **File Support**: Support for multiple formats with 10MB size limit and proper validation
- **Smart Import**: Automatic transaction categorization and duplicate account/category creation
- **User Interface**: Professional upload component with progress tracking and result preview
- **Backend Processing**: Multer-based file handling with robust error management and AI analysis
- **Data Integration**: Seamless import of processed transactions into existing user accounts

The application follows a monorepo structure with shared TypeScript schemas between frontend and backend, ensuring type safety across the entire stack. The architecture supports scalability through its modular component design and efficient data fetching patterns.