import { redirect } from "next/navigation";
import { authorize } from "../../../lib/authorization.js";

export const metadata = {
  title: "Add student | Instituto Privado Salvador Moncada",
  description: "Create a new student profile with identity and contact details.",
};

export default async function NewStudentLayout({ children }) {
  const access = await authorize(["admin", "staff"]);
  if (access.response) {
    redirect(access.response.status === 401 ? "/login" : "/students");
  }
  return children;
}
