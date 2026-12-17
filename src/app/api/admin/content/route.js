import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/adminAuth";
import { getDefaultCmsData, getLiveCmsData, saveLiveCmsData } from "@/lib/cmsStore";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getLiveCmsData();
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const nextData = body?.reset ? getDefaultCmsData() : body;
    const saved = await saveLiveCmsData(nextData);

    // Revalidate every route across the site immediately
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath("/courses/[slug]", "page");
    revalidatePath("/pricing");
    revalidatePath("/plans/[slug]", "page");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/cities");
    revalidatePath("/cities/[slug]", "page");

    return NextResponse.json({ ok: true, data: saved });
  } catch (err) {
    return NextResponse.json({ error: err?.message || "Failed to save" }, { status: 500 });
  }
}
