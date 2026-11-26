export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getCurrentProfile, homeForRole } from "@/lib/data";
export default async function Home() {
  const { profile, configured } = await getCurrentProfile();
  if (!configured) redirect("/login");
  redirect(homeForRole(profile?.role));
}
