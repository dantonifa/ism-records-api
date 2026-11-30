import { redirect } from "next/navigation";
import { authorize } from "../../lib/authorization.js";
import "./students.css";

export const metadata = {
  title: "Students | Instituto Privado Salvador Moncada",
  description: "Search, view, and manage student profiles for authorized school staff.",
};

export default async function StudentsLayout({ children }) {
  const access = await authorize(["admin", "staff", "teacher"]);
  if (access.response) {
    redirect(access.response.status === 401 ? "/login" : "/");
  }
  return children;
}
