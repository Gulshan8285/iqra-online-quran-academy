import { getAdminSession } from "@/lib/adminAuth";
import { getLiveCmsData } from "@/lib/cmsStore";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false }
};

export default async function AdminPage() {
  const session = await getAdminSession();
  const data = await getLiveCmsData();
  return <AdminDashboard initialAuthed={Boolean(session)} initialData={data} />;
}
