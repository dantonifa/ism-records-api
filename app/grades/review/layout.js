import { redirect } from "next/navigation";
import { authorize } from "../../../lib/authorization.js";

export default async function GradeReviewLayout({ children }) {
  const access = await authorize(["admin", "staff"]);
  if (access.response) {
    redirect(access.response.status === 401 ? "/login" : "/");
  }
  return children;
}
