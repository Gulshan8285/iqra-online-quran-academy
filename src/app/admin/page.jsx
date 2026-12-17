import { getAdminSession } from "@/lib/adminAuth";
import { getLiveCmsData } from "@/lib/cmsStore";
import { getStudentsDb, sanitizeStudent } from "@/lib/studentStore";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false }
};

export default async function AdminPage() {
  const session = await getAdminSession();
  const data = await getLiveCmsData();
  const students = session ? (await getStudentsDb()).map(sanitizeStudent) : [];
  return <AdminDashboard initialAuthed={Boolean(session)} initialData={data} initialStudents={students} />;
}
