import { redirect } from "next/navigation";
import { authorize } from "../../lib/authorization.js";
import "../students/students.css";

export const metadata = {
  title: "Academic records | Instituto Privado Salvador Moncada",
  description: "Browse academic records linked to student profiles.",
};

export default async function RecordsLayout({ children }) {
  const access = await authorize(["admin", "staff", "teacher"]);
  if (access.response) {
    redirect(access.response.status === 401 ? "/login" : "/");
  }
  return children;
}
