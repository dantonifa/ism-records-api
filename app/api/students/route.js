import { authorize, assignedStudentFilter } from "../../../lib/authorization.js";
import { createStudentHandlers } from "../../../lib/studentHandlers.js";

const handlers = createStudentHandlers(authorize, assignedStudentFilter);

export const GET = handlers.list;
export const POST = handlers.create;
