# AppPech - Pirogue Registration System

A comprehensive system for managing pirogue (fishing boat) registrations and owners in Senegal.

## Project Structure

```
AppPech/
├── backend/          # Express.js API server
├── frontend/         # React + Vite frontend
└── package.json      # Root package.json for managing both services
```

## Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB (running locally or cloud instance)

### Installation

1. **Install all dependencies:**

   ```bash
   npm run install:all
   ```

2. **Set up environment variables:**

   Create a `.env` file in the `backend/` directory:

   ```env
   # Database Configuration
   MONGODB_URI=mongodb://localhost:27017/apppech

   # Session Configuration
   SESSION_SECRET=your-session-secret-here

   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # CORS Configuration
   CORS_ORIGIN=http://localhost:5173

   # Authentication Configuration
   AUTH_USERNAME=admin
   AUTH_PASSWORD=admin123
   ```

3. **Start both services in development mode:**

   ```bash
   npm run dev
   ```

   This will start:

   - Backend server on http://localhost:5000
   - Frontend development server on http://localhost:5173

### Available Scripts

#### Root Level (from project root)

- `npm run dev` - Start both backend and frontend in development mode
- `npm run dev:backend` - Start only the backend server
- `npm run dev:frontend` - Start only the frontend development server
- `npm run build` - Build both backend and frontend for production
- `npm run install:all` - Install dependencies for all packages
- `npm run clean` - Remove all node_modules directories

#### Backend (from backend/ directory)

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server

#### Frontend (from frontend/ directory)

- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## API Endpoints

The backend provides the following API endpoints:

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/user` - Get current user info

### Owners

- `GET /api/owners` - Get all owners (with optional search)
- `POST /api/owners` - Create new owner
- `GET /api/owners/:id` - Get owner by ID

### Vessels

- `GET /api/vessels` - Get all vessels (with filters)
- `POST /api/vessels` - Create new vessel
- `GET /api/vessels/:id` - Get vessel by ID
- `GET /api/vessels/registration` - Get vessel by registration number
- `POST /api/vessels/preview-registration` - Preview registration number

### Statistics

- `GET /api/stats` - Get vessel statistics

## Development

### Backend Development

The backend is built with:

- Express.js for the web server
- MongoDB with Mongoose for the database
- Passport.js for authentication
- TypeScript for type safety
- Vite for development tooling

### Frontend Development

The frontend is built with:

- React 19 with TypeScript
- Vite for fast development
- TanStack Query for data fetching
- Tailwind CSS for styling
- Radix UI for accessible components
- Recharts for data visualization

### Database Schema

The system uses MongoDB with the following main collections:

- `owners` - Vessel owners information
- `vessels` - Vessel registration data
- `sessions` - User session data

## Production Deployment

1. **Build both services:**

   ```bash
   npm run build
   ```

2. **Set up production environment variables**

3. **Start the production server:**
   ```bash
   npm start
   ```

The backend will serve the built frontend files in production mode.

## Troubleshooting

### Common Issues

1. **Port conflicts:** Make sure ports 5000 and 5173 are available
2. **MongoDB connection:** Ensure MongoDB is running and accessible
3. **CORS issues:** Check that the CORS_ORIGIN in backend .env matches your frontend URL
4. **Authentication:** Default credentials are admin/admin123 (change in production)

### Development Tips

- The backend automatically serves the frontend in development mode
- Use the root `npm run dev` command to start both services simultaneously
- Check the browser console and server logs for debugging information
- The frontend uses React Query for caching and state management
