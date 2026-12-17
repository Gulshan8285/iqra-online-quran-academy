import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/studentAuth";
import StudentAuthCard from "@/components/StudentAuthCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Student Login & Create Account"
};

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  const redirectTo = sp?.redirect || "/my-account";
  const session = await getStudentSession();
  if (session) redirect(redirectTo);

  return (
    <main>
      <section style={{ padding: "48px 0 80px" }}>
        <div className="container">
          <StudentAuthCard redirectTo={redirectTo} />
        </div>
      </section>
    </main>
  );
}
