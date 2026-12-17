# Code0 Usage Documentation

## Activity 1 – Repository Exploration and Architecture Understanding

**Objective:** Understand the existing React project structure.

**What Code0 did:** Identified project files, explained the purpose of the React components and traced the rendering flow from index.html through main.jsx to App.jsx.

**Independent verification:** Checked the actual files in VS Code and confirmed the React entry point, component imports and CSS files.

**Outcome:** Understood the frontend architecture and identified that the backend and database still need to be implemented.



## Activity 2 – End-to-End Application Workflow Analysis

**Objective:** Understand how data travels from the React frontend through the Express backend and gets stored in MongoDB.

**What Code0 did:**
- Traced the React frontend's GET and POST request workflows.
- Identified the Express routes and corresponding controller functions.
- Explained how the Mongoose TestCase model validates and stores documents.
- Traced how MongoDB responses return to the React frontend.
- Identified potential implementation and maintainability issues.

**Independent verification:**
- Checked the API URL and fetch operations in `frontend/src/App.jsx`.
- Verified route registration in `backend/server.js` and `backend/routes/testCaseRoutes.js`.
- Checked controller functions in `backend/controllers/testCaseController.js`.
- Inspected the schema and validation rules in `backend/models/TestCase.js`.
- Independently tested the GET, POST, PUT and DELETE operations through the application.

**Key findings:**
- The frontend communicates with the backend through REST APIs.
- MongoDB stores test cases using the Mongoose model.
- The application currently relies on React state for immediate UI updates and MongoDB for persistent storage.
- The API URL is hard-coded in the frontend.
- Validation errors currently need more appropriate HTTP status handling.
- The frontend form does not yet expose all fields supported by the database schema.

**Outcome:** Developed an understanding of the complete frontend-to-database workflow and identified practical improvements involving validation, configuration, error handling and maintainability.
