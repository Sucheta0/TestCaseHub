
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getTestCases,
  getTestCaseById,
  createTestCase,
  updateTestCase,
  deleteTestCase,
} from "../controllers/testCaseController.js";

const router = express.Router();

// Protect every test-case endpoint.
router.use(protect);

router.get("/", getTestCases);
router.get("/:id", getTestCaseById);
router.post("/", createTestCase);
router.put("/:id", updateTestCase);
router.delete("/:id", deleteTestCase);

export default router;
