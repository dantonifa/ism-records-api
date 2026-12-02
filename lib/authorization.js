import { auth } from "../auth.js";
import User from "../models/User.js";
import { dbConnect } from "./db.js";
import { createAuthorization } from "./accessPolicy.js";
import { assignedRecordFilter, assignedStudentFilter } from "./assignmentFilters.js";

export const authorize = createAuthorization(auth, dbConnect, (id) =>
  User.findById(id).lean()
);

export { assignedRecordFilter, assignedStudentFilter };
