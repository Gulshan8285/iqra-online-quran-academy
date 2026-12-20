import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/studentAuth";
import { getStudentsDb } from "@/lib/studentStore";
import StudentAuthCard from "@/components/StudentAuthCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Student Login & Create New Account"
};

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  const redirectTo = sp?.redirect || "/my-account";
  const requestedMode = sp?.mode === "signup" ? "signup" : "login";
  const deletedFlag = sp?.deleted === "1";

  const session = await getStudentSession();
  let staleCookie = false;
  if (session?.id) {
    const students = await getStudentsDb();
    const exists = students.some((s) => s.id === session.id);
    if (exists) {
      redirect(redirectTo);
    } else {
      staleCookie = true;
    }
  }

  return (
    <main>
      <section style={{ padding: "48px 0 80px" }}>
        <div className="container">
          <StudentAuthCard
            redirectTo={redirectTo}
            initialMode={deletedFlag || staleCookie || requestedMode === "signup" ? "signup" : "login"}
            deletedNotice={deletedFlag || staleCookie}
          />
        </div>
      </section>
    </main>
  );
}
