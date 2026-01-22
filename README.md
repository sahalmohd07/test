# Vessel Issue Reporting System

A full-stack web application for managing vessels and reporting issues, built with Next.js, Node.js, and SQLite.

## Features

- **Authentication**: JWT-based authentication with role-based access control
- **User Roles**:
  - **Fleet Admin**: Can manage vessels (CRUD), view all issues, update issue status, and run maintenance scans
  - **Crew Member**: Can view assigned vessels, report issues, and view their reported issues with recommendations
- **Vessel Management**: Track vessel details (name, IMO, flag, type, status, last inspection date)
- **Issue Reporting**: Report issues with category, description, priority, and status tracking
- **Maintenance Scan**: Automated scan to identify vessels needing attention

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, React
- **Backend**: Node.js, Express, TypeScript
- **Database**: SQLite
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── db/          # Database setup and connection
│   │   ├── middleware/  # Authentication middleware
│   │   ├── routes/      # API routes
│   │   ├── scripts/     # Seed and export scripts
│   │   ├── types/       # TypeScript type definitions
│   │   └── index.ts     # Express server entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── lib/         # API client and utilities
│   │   ├── pages/       # Next.js pages
│   │   ├── styles/      # CSS modules
│   │   └── types/       # TypeScript type definitions
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PORT=3001
NODE_ENV=development
```

4. Seed the database with test data:
```bash
npm run seed
```

5. Start the development server:
```bash
npm run dev
```

The backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file:
```bash
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Test Credentials

After running the seed script, you can use these credentials:

**Fleet Admin:**
- Email: `admin@fleet.com`
- Password: `admin123`

**Crew Member:**
- Email: `crew@vessel.com`
- Password: `crew123`

## Database Export to CSV

To export the database to CSV files, run:

```bash
cd backend
npm run export-csv
```

This will create CSV files in `backend/exports/`:
- `users.csv`
- `vessels.csv`
- `issues.csv`
- `assignments.csv`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login and receive JWT token

### Vessels
- `GET /api/vessels` - Get all vessels (role-based filtering)
- `GET /api/vessels/:id` - Get single vessel
- `POST /api/vessels` - Create vessel (Admin only)
- `PUT /api/vessels/:id` - Update vessel (Admin only)
- `DELETE /api/vessels/:id` - Delete vessel (Admin only)

### Issues
- `GET /api/issues` - Get all issues (role-based filtering)
- `GET /api/issues/:id` - Get single issue
- `GET /api/issues/vessel/:vesselId` - Get issues for a vessel
- `POST /api/issues` - Create issue (Crew only)
- `PUT /api/issues/:id` - Update issue (Admin only)

### Maintenance
- `POST /api/maintenance/scan` - Run maintenance scan (Admin only)

## Frontend Pages

- `/login` - Login page
- `/vessels` - Vessels list (role-based)
- `/issues/report` - Report new issue (Crew only)
- `/issues/my` - My reported issues (Crew only)
- `/admin/vessels` - Vessel management (Admin only)

## Development

### Running Both Servers

In separate terminals:

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Then open `http://localhost:3000` in your browser.

### Building for Production

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

## Time Log

- Backend setup and API development: ~2 hours
- Frontend setup and UI development: ~1.5 hours
- Testing and bug fixes: ~0.5 hours
- **Total: ~4 hours**

## Future Improvements

If given more time, I would focus on:

1. **Testing**: Add comprehensive unit tests for business logic and integration tests for API endpoints
2. **UI/UX Enhancements**: Improve the visual design with a modern UI library (e.g., Tailwind CSS or Material-UI), add loading states, and implement optimistic UI updates
3. **Pagination & Search**: Add pagination to list views and implement search/filter functionality
4. **Real-time Updates**: Implement WebSocket support for real-time issue updates
5. **File Attachments**: Allow users to attach images/documents to issues
6. **Email Notifications**: Send email notifications when issues are created or updated
7. **Advanced Reporting**: Add analytics dashboard with charts and reports
8. **Database Migration System**: Implement proper database migrations instead of direct SQL
9. **Error Handling**: More comprehensive error handling and user-friendly error messages
10. **Accessibility**: Improve accessibility with proper ARIA labels and keyboard navigation

## Notes

- The database file (`vessel_issues.db`) is created automatically on first run
- JWT tokens expire after 24 hours
- All API endpoints require authentication except `/api/auth/login`
- Role-based access control is enforced on both frontend and backend

## License

ISC
