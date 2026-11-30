import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";
import { dbConnect } from "../lib/db.js";

const DEMO_USERS = [
  {
    name: "Demo Administrator",
    email: "demo.admin@ism.example",
    password: "DemoAdmin123!",
    role: "admin",
  },
  {
    name: "Demo Staff",
    email: "demo.staff@ism.example",
    password: "DemoStaff123!",
    role: "staff",
  },
  {
    name: "Demo Teacher",
    email: "demo.teacher@ism.example",
    password: "DemoTeacher123!",
    role: "teacher",
  },
];

async function ensureTeacherRecord() {
  const Teacher =
    mongoose.models.Teacher ||
    mongoose.model(
      "Teacher",
      new mongoose.Schema({
        teacherId: { type: String, required: true, unique: true },
        name: { type: String, required: true },
        department: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String },
      }),
    );

  const teacherEmail = "demo.teacher@ism.example";
  let teacher = await Teacher.findOne({ email: teacherEmail });

  if (!teacher) {
    teacher = await Teacher.create({
      teacherId: "DEMO-TCH-001",
      name: "Demo Teacher",
      department: "General Studies",
      email: teacherEmail,
      phone: "000-000-0000",
    });
    console.log(`Created teacher record: ${teacher.teacherId}`);
  }

  return teacher;
}

async function seedDemoUsers() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Set MONGODB_URI before seeding demo users.");
  }

  await dbConnect();
  const teacherRecord = await ensureTeacherRecord();

  for (const account of DEMO_USERS) {
    const existing = await User.findOne({ email: account.email }).select("+password");
    const teacherId = account.role === "teacher" ? teacherRecord._id : undefined;

    if (existing) {
      existing.name = account.name;
      existing.password = account.password;
      existing.role = account.role;
      existing.isActive = true;
      if (teacherId) {
        existing.teacherId = teacherId;
      }
      await existing.save();
      console.log(`Updated ${account.role}: ${account.email}`);
      continue;
    }

    await User.create({
      ...account,
      isActive: true,
      ...(teacherId ? { teacherId } : {}),
    });
    console.log(`Created ${account.role}: ${account.email}`);
  }

  console.log("Demo users are ready.");
  process.exit(0);
}

seedDemoUsers().catch((error) => {
  console.error("Unable to seed demo users:", error.message);
  process.exit(1);
});
