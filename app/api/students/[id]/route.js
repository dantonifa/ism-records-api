import { authorize, assignedStudentFilter } from "../../../../lib/authorization.js";
import { createStudentHandlers } from "../../../../lib/studentHandlers.js";

const handlers = createStudentHandlers(authorize, assignedStudentFilter);

export const GET = handlers.get;
export const PATCH = handlers.update;
export const DELETE = handlers.archive;
