const mongoose = require("mongoose");
const Record = require("../models/record");
const recordsData = require("./student-records.json");

const seedDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const records = Array.isArray(recordsData)
      ? recordsData
      : [recordsData];

    if (records.length === 0) {
      console.log("No records to seed.");
      return;
    }

    const operations = records.map((record) => ({
      updateOne: {
        filter: { studentId: record.studentId },
        update: { $set: record },
        upsert: true,
      },
    }));

    const result = await Record.bulkWrite(operations);

    console.log("Seed completed successfully.");
    console.log(`Inserted: ${result.upsertedCount}`);
    console.log(`Updated: ${result.modifiedCount}`);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

seedDB();