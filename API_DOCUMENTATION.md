# API Documentation

## Base URL
`http://localhost:3001/api`

## Authentication

All endpoints (except `/auth/login`) require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### POST /auth/login
Login and receive JWT token.

**Request Body:**
```json
{
  "email": "admin@fleet.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@fleet.com",
    "role": "FLEET_ADMIN"
  }
}
```

---

### Vessels

#### GET /vessels
Get all vessels. Returns different results based on user role:
- **Admin**: All vessels
- **Crew**: Only assigned vessels

**Response:**
```json
[
  {
    "id": 1,
    "name": "MV Ocean Star",
    "imo": "IMO1234567",
    "flag": "Panama",
    "type": "Container Ship",
    "status": "Active",
    "lastInspectionDate": "2023-06-15",
    "openIssueCount": 2
  }
]
```

#### GET /vessels/:id
Get a single vessel by ID.

**Response:**
```json
{
  "id": 1,
  "name": "MV Ocean Star",
  "imo": "IMO1234567",
  "flag": "Panama",
  "type": "Container Ship",
  "status": "Active",
  "lastInspectionDate": "2023-06-15"
}
```

#### POST /vessels
Create a new vessel. **Admin only.**

**Request Body:**
```json
{
  "name": "MV New Vessel",
  "imo": "IMO9999999",
  "flag": "Panama",
  "type": "Container Ship",
  "status": "Active",
  "lastInspectionDate": "2024-01-15"
}
```

#### PUT /vessels/:id
Update a vessel. **Admin only.**

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Name",
  "status": "Maintenance"
}
```

#### DELETE /vessels/:id
Delete a vessel. **Admin only.**

---

### Issues

#### GET /issues
Get all issues. Returns different results based on user role:
- **Admin**: All issues
- **Crew**: Only issues created by the user

**Response:**
```json
[
  {
    "id": 1,
    "vesselId": 1,
    "category": "Engine",
    "description": "Unusual noise from main engine",
    "priority": "High",
    "status": "Open",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "createdBy": 2
  }
]
```

#### GET /issues/:id
Get a single issue by ID.

#### GET /issues/vessel/:vesselId
Get all issues for a specific vessel.

#### POST /issues
Create a new issue. **Crew only.**

**Request Body:**
```json
{
  "vesselId": 1,
  "category": "Engine",
  "description": "Unusual noise from main engine during operation",
  "priority": "High"
}
```

**Note:** Crew members can only create issues for vessels they are assigned to.

#### PUT /issues/:id
Update an issue (status, priority). **Admin only.**

**Request Body:**
```json
{
  "status": "Resolved",
  "priority": "Med"
}
```

---

### Maintenance

#### POST /maintenance/scan
Run a maintenance scan on all active vessels. **Admin only.**

**Response:**
```json
{
  "message": "Maintenance scan completed",
  "scannedVessels": 3,
  "results": [
    {
      "vesselId": 1,
      "vesselName": "MV Ocean Star",
      "imo": "IMO1234567",
      "daysSinceInspection": 180,
      "openIssueCount": 2,
      "needsAttention": true,
      "recommendation": "Schedule inspection and review open issues"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Invalid input",
  "details": [...]
}
```

### 401 Unauthorized
```json
{
  "error": "No token provided"
}
```
or
```json
{
  "error": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "error": "Insufficient permissions"
}
```
or
```json
{
  "error": "Access denied"
}
```

### 404 Not Found
```json
{
  "error": "Vessel not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Example cURL Commands

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fleet.com","password":"admin123"}'
```

### Get Vessels (with token)
```bash
curl -X GET http://localhost:3001/api/vessels \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Issue (Crew)
```bash
curl -X POST http://localhost:3001/api/issues \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "vesselId": 1,
    "category": "Engine",
    "description": "Test issue",
    "priority": "High"
  }'
```

### Run Maintenance Scan (Admin)
```bash
curl -X POST http://localhost:3001/api/maintenance/scan \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```
