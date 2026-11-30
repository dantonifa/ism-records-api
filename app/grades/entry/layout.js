import { redirect } from "next/navigation";
import { authorize } from "../../../lib/authorization.js";

export default async function GradeEntryLayout({ children }) {
  const access = await authorize(["teacher"]);
  if (access.response) {
    redirect(access.response.status === 401 ? "/login" : "/");
  }
  return children;
}
