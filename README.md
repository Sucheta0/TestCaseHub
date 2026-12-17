# TestCaseHub – Test Case Management System

## Project Overview

TestCaseHub is a full-stack web application designed to simplify test case management. It allows users to securely register, log in, create, view, update, delete, and manage software test cases through a central dashboard.

The application helps organise testing activities by module, priority, and execution status.

## Features

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Personalised dashboard with test case statistics.
- Create, view, update, and delete test cases.
- Organise test cases by module.
- Set priority: High, Medium, Low.
- Track status: Not Run, Passed, Failed, Blocked.
- Search and filter test cases.
- MongoDB persistence.
- Protected test case API endpoints.
- User-specific test case access.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Development | VS Code, Code0 |

## Application Architecture

TestCaseHub follows a MERN-based client-server architecture.

1. **React Frontend:** Provides the dashboard, authentication screens, and test case management interface.
2. **Express and Node.js Backend:** Handles API requests, authentication, validation, and business logic.
3. **MongoDB Database:** Stores user accounts and test case records.
4. **JWT Authentication:** Verifies authenticated users before allowing access to protected test case operations.

### Request Flow

React Frontend → Express API → Authentication Middleware → Controller → Mongoose Model → MongoDB

## Project Structure

```text
TestCaseHub/
│
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   └── testCaseController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── TestCase.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── testCaseRoutes.js
│   ├── scripts/
│   │   └── assignLegacyTestCases.js
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- VS Code

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd TestCaseHub
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
```

Do not commit your `.env` file or expose database credentials and JWT secrets.

### 5. Run the backend

```bash
cd backend
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 6. Run the frontend

```bash
cd frontend
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## Core User Workflow

1. A new user registers with their name, email, and password.
2. The application securely hashes the password and stores the user account.
3. The user logs in and receives a JWT authentication token.
4. The token is used to access protected test case APIs.
5. The user creates and manages test cases.
6. Dashboard statistics update based on the test case records.
7. The user can log out and log in again to access their saved records.

## Testing and Verification

The following workflows were tested during development:

- User registration and login.
- Password-based authentication.
- Dashboard access after login.
- Test case creation.
- Test case persistence after refreshing the application.
- Logout and subsequent login.
- Recovery of existing test case records after introducing user-specific ownership.

Further validation should include testing invalid inputs, unauthorised API requests, and access isolation between different user accounts.

## AI-Assisted Development – Code0

Code0, the VS Code development assistant, was used during development to support code understanding and backend review.

### Development activities

1. **Backend validation and security review:** Used Code0 to inspect backend models, authentication, validation, and error-handling logic. Independently reviewed the suggested changes and checked the relevant implementation.

2. **Repository and component understanding:** Document the actual Code0-assisted repository exploration or React component analysis performed during development. Include the prompt and outcome if available.

3. **Full-stack API workflow understanding:** Document the actual Code0-assisted API architecture or CRUD workflow analysis performed during development. Include the prompt and outcome if available.

### Independent verification

Code suggestions were reviewed against the actual project files. Application behaviour was independently checked by running the frontend and backend, testing authentication, and verifying test case persistence.


## Screenshots and Demo

### Login Page
![TestCaseHub Login](docs/screenshots/login.png)

### Dashboard
![TestCaseHub Dashboard](docs/screenshots/dashboard1.png)
![TestCaseHub Dashboard](docs/screenshots/dashboard2.png)

### Create Test Case
![Create Test Case](docs/screenshots/create-test-case1.png)
![Create Test Case](docs/screenshots/create-test-case2.png)


**GitHub Repository:** https://github.com/Sucheta0/TestCaseHub

**Demo:** Run locally using the installation instructions above.


Add screenshots of:

- Login and registration pages.
- Main dashboard.
- Test case listing.
- Create test case interface.

**Demo Link:** Add your demo URL here.

## Current Limitations

- The application currently focuses on core test case management.
- Automated test execution is not currently implemented.
- Deployment and production monitoring may require additional configuration.

## Author

**Sucheta Rout**

Software Developer Intern Assessment Project

**Project:** TestCaseHub
x