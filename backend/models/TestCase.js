
import mongoose from "mongoose";

const testCaseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },

    title: {
      type: String,
      required: [true, "Test case title is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    module: {
      type: String,
      required: [true, "Module is required"],
      trim: true,
    },

    steps: {
      type: [String],
      default: [],
    },

    expectedResult: {
      type: String,
      default: "",
      trim: true,
    },

    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Not Run", "Passed", "Failed", "Blocked"],
      default: "Not Run",
    },
  },
  {
    timestamps: true,
  }
);

const TestCase = mongoose.model("TestCase", testCaseSchema);

export default TestCase;
