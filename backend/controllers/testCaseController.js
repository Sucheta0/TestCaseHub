
import TestCase from "../models/TestCase.js";

// GET: Fetch only the logged-in user's test cases
export const getTestCases = async (req, res, next) => {
  try {
    const testCases = await TestCase.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: testCases.length,
      data: testCases,
    });
  } catch (error) {
    next(error);
  }
};

// GET: Fetch one test case belonging to the logged-in user
export const getTestCaseById = async (req, res, next) => {
  try {
    const testCase = await TestCase.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!testCase) {
      return res.status(404).json({
        success: false,
        message: "Test case not found",
      });
    }

    res.status(200).json({
      success: true,
      data: testCase,
    });
  } catch (error) {
    next(error);
  }
};

// POST: Create a test case for the logged-in user
export const createTestCase = async (req, res, next) => {
  try {
    const testCase = await TestCase.create({
      ...req.body,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Test case created successfully",
      data: testCase,
    });
  } catch (error) {
    next(error);
  }
};

// PUT: Update only the logged-in user's test case
export const updateTestCase = async (req, res, next) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "module",
      "steps",
      "expectedResult",
      "priority",
      "status",
    ];

    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) =>
        allowedFields.includes(key)
      )
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided",
      });
    }

    const testCase = await TestCase.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!testCase) {
      return res.status(404).json({
        success: false,
        message: "Test case not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Test case updated successfully",
      data: testCase,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: Delete only the logged-in user's test case
export const deleteTestCase = async (req, res, next) => {
  try {
    const testCase = await TestCase.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!testCase) {
      return res.status(404).json({
        success: false,
        message: "Test case not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Test case deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
