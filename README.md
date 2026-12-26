# ApplyTrack – Job Application Tracking System

**ApplyTrack** is a full-stack MERN application designed to help users organize, manage, and track their job applications from a single dashboard.

It allows users to add job applications, update their details, monitor application statuses, search and filter records, and manage follow-up reminders.

**Live Demo:** https://applytrack-vmt9.onrender.com  
**GitHub Repository:** https://github.com/Mithun9064/ApplyTrack

---

## Table of Contents

- [Project Overview](#1-project-overview)
- [Features](#2-features)
- [Technology Stack](#3-technology-stack)
- [Application Architecture](#4-application-architecture)
- [Project Structure](#5-project-structure)
- [Installation and Setup](#6-installation-and-setup)
- [Environment Variables](#7-environment-variables)
- [Running the Application](#8-running-the-application)
- [API Documentation](#9-api-documentation)
- [Validation and Error Handling](#10-validation-and-error-handling)
- [Testing](#11-testing)
- [Deployment](#12-deployment)
- [Code0 AI-Assisted Development](#13-code0-ai-assisted-development)
- [Security Considerations](#14-security-considerations)
- [Limitations and Future Enhancements](#15-limitations-and-future-enhancements)
- [Screenshots](#16-screenshots)
- [Learning Outcomes](#17-learning-outcomes)
- [Author](#18-author)

---

## 1. Project Overview

Managing multiple job applications can become difficult when information is scattered across spreadsheets, emails, and notes.

ApplyTrack addresses this problem by providing a centralized platform where users can maintain their job application records and monitor their progress.

The application follows a client-server architecture:

- The React frontend provides the user interface.
- The Node.js and Express backend handles application logic and API requests.
- MongoDB stores application data.
- Mongoose manages database operations and schema validation.
- Zod validates incoming request data.

The project was developed to demonstrate practical full-stack development, REST API implementation, database integration, validation, error handling, automated testing, and deployment.

## 2. Features

### Job Application Management

- Add new job applications.
- View saved application records.
- Edit existing application details.
- Delete applications with confirmation.
- Store relevant company and job information.

### Application Tracking

- Track application progress through different statuses.
- Search and filter application records.
- Manage follow-up dates.
- Mark follow-ups as completed.

### Backend and Reliability

- RESTful API architecture.
- Request validation using Zod.
- Database schema validation using Mongoose.
- Centralized error-handling middleware.
- Consistent JSON error responses.
- MongoDB Atlas integration.

### Development and Testing

- Automated backend tests.
- Environment-based configuration.
- Git and GitHub version control.
- Production deployment through Render.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19 |
| Build Tool | Vite 7 |
| Backend | Node.js |
| Backend Framework | Express 5 |
| Database | MongoDB Atlas |
| ODM | Mongoose 9 |
| Request Validation | Zod 4 |
| Security Middleware | Helmet, CORS |
| Logging | Morgan |
| Testing | Node.js Test Runner, Supertest |
| Test Database | mongodb-memory-server |
| Version Control | Git and GitHub |
| Deployment | Render |

## 4. Application Architecture

ApplyTrack uses a client-server architecture in which the frontend communicates with the backend through HTTP requests.

### Architecture Diagram

```text
                 USER
                   |
                   v
           REACT FRONTEND
             (Vite)
                   |
                   | HTTP / JSON
                   v
           EXPRESS SERVER
                   |
                   v
              API ROUTES
                   |
                   v
              CONTROLLERS
                   |
                   v
             ZOD VALIDATION
                   |
                   v
             MONGOOSE MODEL
                   |
                   v
              MONGODB ATLAS
```

### Frontend

The frontend is developed using React.

Its responsibilities include:

- Displaying the application dashboard.
- Collecting job application details.
- Handling user interactions.
- Communicating with backend APIs.
- Displaying application information and feedback.
- Updating the interface after successful operations.

### Backend

The backend uses Node.js and Express.

Its responsibilities include:

- Defining REST API endpoints.
- Processing incoming HTTP requests.
- Validating request data.
- Executing application-related operations.
- Communicating with MongoDB.
- Handling errors and returning appropriate HTTP responses.

### Database

MongoDB Atlas is used to persist job application records.

Mongoose provides:

- Schema definition.
- Data validation.
- Database queries.
- Document creation and updates.
- Database connection management.

## 5. Project Structure

```text
ApplyTrack/
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   └── applicationController.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   └── Application.js
│   │   ├── routes/
│   │   │   └── applicationRoutes.js
│   │   ├── validators/
│   │   │   └── applicationValidator.js
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── test/
│   │   └── applications.test.js
│   │
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

*This structure highlights the main application files and may omit supporting configuration or component files.*

### Important Directories

| Directory/File | Responsibility |
|---|---|
| `client/src/components/` | Reusable frontend components |
| `client/src/api/` | Frontend API communication |
| `client/src/hooks/` | Custom React hooks |
| `server/src/config/` | Database configuration |
| `server/src/controllers/` | Request processing and application logic |
| `server/src/models/` | MongoDB data models |
| `server/src/routes/` | API route definitions |
| `server/src/validators/` | Request validation schemas |
| `server/src/middleware/` | Error handling and middleware |
| `server/test/` | Backend automated tests |

## 6. Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js 20.19.0 or later
- npm
- Git
- A MongoDB Atlas account or local MongoDB instance

### Step 1: Clone the Repository

```bash
git clone https://github.com/Mithun9064/ApplyTrack.git
```

Navigate to the project directory:

```bash
cd ApplyTrack
```

### Step 2: Install Dependencies

Install the project and workspace dependencies:

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `server` directory.

Add the required configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Replace the MongoDB connection string with your own database connection details.

### Step 4: Start the Application

Run the development command from the project root:

```bash
npm run dev
```

This starts the frontend and backend development servers.

The default local addresses are:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

The backend port can differ if changed in the environment configuration.

## 7. Environment Variables

The backend uses environment variables to manage configuration.

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGODB_URI` | MongoDB connection string |
| `CLIENT_ORIGIN` | Permitted frontend origin for CORS |
| `NODE_ENV` | Application environment |

**Important security note:** Never commit `.env` files or expose database credentials in public repositories. The project's `.gitignore` excludes environment files while allowing `.env.example`.

## 8. Running the Application

The following commands are available from the project root.

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start frontend and backend development servers |
| `npm run build` | Build the frontend for production |
| `npm start` | Start the production backend |
| `npm test` | Run backend automated tests |

### Production Build

Build the frontend:

```bash
npm run build
```

Start the backend:

```bash
npm start
```

In production, the Express application serves the built frontend.

## 9. API Documentation

The backend exposes RESTful endpoints for managing job applications.

### Available Endpoints

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health |
| GET | `/api/applications` | Retrieve application records |
| POST | `/api/applications` | Create a new application |
| PUT | `/api/applications/:id` | Update an existing application |
| DELETE | `/api/applications/:id` | Delete an application |
| PATCH | `/api/applications/:id/follow-up` | Update follow-up completion |

### API Request Flow

A typical request follows this process:

1. The frontend sends an HTTP request.
2. Express receives the request.
3. The appropriate route forwards it to a controller.
4. Incoming data is validated.
5. The controller performs the required database operation.
6. The backend returns a JSON response and appropriate HTTP status code.
7. The frontend updates the displayed information.

### HTTP Status Codes

| Status Code | Description |
|---|---|
| `200` | Request completed successfully |
| `201` | Resource created successfully |
| `204` | Resource deleted successfully |
| `400` | Invalid request |
| `404` | Requested resource not found |
| `409` | Duplicate-key conflict |
| `500` | Unexpected server error |
| `503` | Recognized database connectivity issue |

## 10. Validation and Error Handling

Data validation and error handling are implemented at multiple levels.

### Zod Validation

Zod validates incoming API request data before it reaches the main application logic.

The validation layer checks relevant fields, including:

- Required values.
- String lengths.
- Allowed status and work-mode values.
- Date formats and date relationships.
- Job URL format.
- Follow-up date constraints.

### Mongoose Validation

Mongoose provides an additional validation layer through the database schema.

It helps enforce:

- Expected data types.
- Required fields.
- Permitted values.
- Schema constraints.

### Centralized Error Handling

The Express backend uses centralized error-handling middleware to return consistent JSON responses.

The response structure follows:

```json
{
  "error": {
    "message": "Error description"
  }
}
```

Where applicable, additional validation details can also be returned.

The error-handling middleware includes specific handling for:

- Invalid MongoDB object IDs.
- Missing application records.
- MongoDB duplicate-key errors (`E11000`).
- Recognized MongoDB connectivity errors.
- Unexpected server errors.

This makes API responses more predictable and simplifies debugging.

## 11. Testing

ApplyTrack uses the Node.js built-in test runner and Supertest for backend testing.

The automated tests cover API behavior and error handling.

### Testing Areas

- API health-check endpoint.
- Unknown API routes.
- Application API operations.
- Request validation.
- Error-handling behavior.
- Duplicate-key error handling.
- Database connectivity error handling.

### Run the Tests

Execute the following command from the project root:

```bash
npm test
```

### Latest Test Results

**28 tests passed — 0 failures.**

The latest completed backend test run included the existing tests and additional error-handler tests.

The duplicate-key and database connectivity tests use simulated error objects to verify the error-handling middleware. They do not independently prove that a real duplicate database insertion or live database outage has been integration-tested.

## 12. Deployment

ApplyTrack is deployed using Render, with MongoDB Atlas as its database.

### Deployment Platforms

| Component | Platform |
|---|---|
| Source Code | GitHub |
| Application Hosting | Render |
| Database | MongoDB Atlas |

### Live Application

https://applytrack-vmt9.onrender.com

### Render Configuration

**Build Command:**

```bash
npm install --include=dev && npm run build
```

**Start Command:**

```bash
npm start
```

The MongoDB connection string and production configuration are provided through Render environment variables.

The production backend serves the frontend build, allowing the application to run through a single deployed service.

## 13. Code0 AI-Assisted Development

Code0 was used as an AI-assisted development tool during the project to help inspect and improve the existing codebase.

The objective was to use AI for a clearly defined development task while maintaining independent control over implementation, testing, and verification.

### Activity 1: Backend Error Handling and Reliability Improvements

**Objective**

Improve the backend's handling of database-related errors while preserving the existing API response structure and behavior.

**Task given to Code0**

Code0 was instructed to:

- Inspect the existing backend validation and error-handling implementation.
- Review the existing tests before making modifications.
- Handle MongoDB duplicate-key errors (`E11000`) with HTTP 409.
- Handle recognized database connectivity errors with HTTP 503.
- Preserve the existing JSON error response structure.
- Avoid unrelated architectural changes.
- Avoid adding new dependencies.
- Keep frontend network-error handling unchanged.
- Add or update relevant tests.
- Run the complete backend test suite.
- Show modified files without committing or deploying changes.

**Files Modified**

| File | Changes |
|---|---|
| `server/src/middleware/errorHandler.js` | Added specific handling for duplicate-key and recognized database connectivity errors. |
| `server/test/applications.test.js` | Added tests for the new error-handling behavior. |

**Independent Verification**

The generated changes were reviewed and verified by:

1. Inspecting the modified error-handling middleware.
2. Reviewing the added test cases.
3. Checking that the existing API error-response structure was preserved.
4. Confirming that frontend network-error status `0` handling was not modified.
5. Running the complete backend test suite.

**Outcome**

- Duplicate-key errors are mapped to HTTP 409.
- Recognized database connectivity errors are mapped to HTTP 503.
- Existing unexpected server errors continue to use the generic HTTP 500 response.
- The backend test suite passed with **28 tests and zero failures**.
- No new dependencies were introduced.
- No commit or deployment was performed as part of this task.

**Review and Learning**

The AI-generated changes required review and correction during the process, particularly around test implementation. The final tests were checked against the existing ES module structure and the actual error-handling middleware.

This demonstrated the importance of reviewing AI-generated code rather than accepting its first output without verification.

## 14. Security Considerations

The project includes several basic security and reliability measures:

- Helmet middleware for HTTP security headers.
- CORS configuration to control permitted origins.
- Environment variables for sensitive configuration.
- Request body size limits.
- Zod and Mongoose validation.
- Centralized error handling.
- Controlled database query construction.

### Known Security Limitation

Authentication and authorization are not currently implemented.

Therefore, the application should not be treated as a multi-user system for storing private user information until proper authentication, authorization, and user-specific data isolation are added.

## 15. Limitations and Future Enhancements

ApplyTrack implements the core job application tracking workflow. The following features could improve it further.

| Current Limitation | Future Enhancement |
|---|---|
| No user authentication | Add secure registration and login |
| No user-specific data isolation | Associate application records with authenticated users |
| No pagination | Implement server-side pagination |
| No API rate limiting | Introduce rate-limiting middleware |
| Basic reporting | Add statistics and dashboard charts |
| No automated notifications | Add email or notification-based reminders |

These are proposed enhancements and are not currently implemented features.

## 16. Screenshots

The following sections are reserved for screenshots of the actual application.

## 16. Screenshots

### 16.1 Application Dashboard – Desktop

![Desktop Dashboard](./docs/screenshot-desktop.png)

### 16.2 Add New Application – Desktop

![Add Application Form](./docs/screenshot-form.png)

### 16.3 Application Dashboard – Mobile

![Mobile Dashboard](./docs/screenshot-mobile.png)

### 16.4 Add New Application – Mobile

![Mobile Application Form](./docs/screenshot-mobile-form.png)


## 17. Learning Outcomes

Developing ApplyTrack provided practical experience in:

- Building a full-stack application using the MERN stack.
- Developing REST APIs using Node.js and Express.
- Connecting a backend application to MongoDB Atlas.
- Performing database operations using Mongoose.
- Implementing request validation using Zod.
- Designing centralized error-handling middleware.
- Writing and executing automated backend tests.
- Debugging application and deployment issues.
- Managing source code using Git and GitHub.
- Deploying an application using Render.
- Using AI-assisted development tools while independently reviewing and verifying code.

## 18. Author

**P. Yash Mithun Raj**

B.Tech – Cybersecurity

GitHub: https://github.com/Mithun9064

---

## Project Links

- **Live Application:** https://applytrack-vmt9.onrender.com
- **GitHub Repository:** https://github.com/Mithun9064/ApplyTrack

---

**ApplyTrack – Simplifying the job application tracking process.**
