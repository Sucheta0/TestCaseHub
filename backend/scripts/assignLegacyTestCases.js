
import "dotenv/config";
import mongoose from "mongoose";
import readline from "readline";

import User from "../models/User.js";
import TestCase from "../models/TestCase.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

async function migrate() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from your .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB.");

    const email = (await ask("Enter your registered account email: "))
      .trim()
      .toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
      console.log("No account found with that email. Nothing changed.");
      return;
    }

    const filter = {
      $or: [
        { userId: { $exists: false } },
        { userId: null },
      ],
    };

    const count = await TestCase.countDocuments(filter);

    console.log(`\nAccount found: ${user.email}`);
    console.log(`Legacy test cases found: ${count}`);

    if (count === 0) {
      console.log("Nothing needs migrating.");
      return;
    }

    const confirm = (await ask(
      "\nAre these legacy records yours? Type YES to assign them: "
    )).trim();

    if (confirm !== "YES") {
      console.log("Migration cancelled. No records changed.");
      return;
    }

    const result = await TestCase.updateMany(filter, {
      $set: { userId: user._id },
    });

    console.log(`\nMigration complete. Updated ${result.modifiedCount} records.`);
  } catch (error) {
    console.error("Migration failed:", error.message);
  } finally {
    await mongoose.disconnect();
    rl.close();
  }
}

migrate();
