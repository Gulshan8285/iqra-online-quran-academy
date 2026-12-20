import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/studentAuth";
import { getStudentsDb, sanitizeStudent } from "@/lib/studentStore";
import { getLiveCmsData } from "@/lib/cmsStore";
import MyAccountClient from "@/components/MyAccountClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account & My Courses"
};

export default async function MyAccountPage() {
  const session = await getStudentSession();
  if (!session) redirect("/login?redirect=/my-account");

  const students = await getStudentsDb();
  const student = students.find((s) => s.id === session.id);
  if (!student) redirect("/login?mode=signup&deleted=1&redirect=/my-account");

  const { courses } = await getLiveCmsData();
  return <MyAccountClient student={sanitizeStudent(student)} courses={courses} />;
}
