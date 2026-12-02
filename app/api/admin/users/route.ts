import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Admin-only user management for the dashboard.
// POST   — create a login (agent, admin or company) and its profile row.
// PATCH  — change an existing person's role (e.g. promote an agent to admin).
// DELETE — remove a login completely (the profile row goes with it).
// Every call first proves the caller is signed in with an admin profile,
// then uses the service role client to do the privileged work.

const ROLES = ["admin", "agent", "company"];

async function requireAdmin() {
  const sb = await createClient();
  if (!sb) return { error: "The app is not connected to its database yet.", status: 503 } as const;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Please sign in again.", status: 401 } as const;
  const { data: profile } = await sb.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "admin") return { error: "Only admins can manage logins.", status: 403 } as const;
  return { user } as const;
}

function adminClientOr503() {
  const admin = createAdminClient();
  if (!admin) {
    return { error: "Adding logins from the dashboard is not switched on yet. The server key (SUPABASE_SERVICE_ROLE_KEY) is missing in the hosting settings.", status: 503 } as const;
  }
  return { admin } as const;
}

export async function POST(req: Request) {
  const gate = await requireAdmin();
  if ("error" in gate) return NextResponse.json({ error: gate.error }, { status: gate.status });
  const svc = adminClientOr503();
  if ("error" in svc) return NextResponse.json({ error: svc.error }, { status: svc.status });
  const admin = svc.admin;

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const full_name = String(body.full_name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const password = String(body.password || "");
  const role = String(body.role || "");
  const company_id = body.company_id ? String(body.company_id) : null;

  if (!full_name) return NextResponse.json({ error: "Enter the person's full name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  if (!ROLES.includes(role)) return NextResponse.json({ error: "Choose a role: agent, admin or company." }, { status: 400 });
  if (role === "company" && !company_id) return NextResponse.json({ error: "Choose the company this login belongs to." }, { status: 400 });

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: { full_name },
  });
  if (createErr || !created?.user) {
    const msg = createErr?.message || "Could not create the login.";
    if (/already/i.test(msg)) {
      return NextResponse.json({ error: "That email already has a login. Use a different email, or change that person's role instead." }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const { error: profErr } = await admin.from("profiles").insert({
    id: created.user.id, role, full_name, phone: phone || null,
    company_id: role === "company" ? company_id : null,
  });
  if (profErr) {
    // Roll back so a failed profile never leaves a login that cannot be used.
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: "The login could not be completed, so nothing was saved. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id: created.user.id });
}

export async function PATCH(req: Request) {
  const gate = await requireAdmin();
  if ("error" in gate) return NextResponse.json({ error: gate.error }, { status: gate.status });
  const svc = adminClientOr503();
  if ("error" in svc) return NextResponse.json({ error: svc.error }, { status: svc.status });
  const admin = svc.admin;

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const user_id = String(body.user_id || "");
  const role = String(body.role || "");
  const company_id = body.company_id ? String(body.company_id) : null;

  if (!user_id || !ROLES.includes(role)) return NextResponse.json({ error: "Choose a person and a role." }, { status: 400 });
  if (user_id === gate.user.id) {
    return NextResponse.json({ error: "You cannot change your own role. Ask another admin to do it, so the business is never locked out." }, { status: 400 });
  }
  if (role === "company" && !company_id) {
    return NextResponse.json({ error: "Company logins are created from the Companies page, where the company is chosen." }, { status: 400 });
  }

  const updates: { role: string; company_id: string | null } = {
    role, company_id: role === "company" ? company_id : null,
  };
  const { error } = await admin.from("profiles").update(updates).eq("id", user_id);
  if (error) return NextResponse.json({ error: "Could not change the role. Please try again." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const gate = await requireAdmin();
  if ("error" in gate) return NextResponse.json({ error: gate.error }, { status: gate.status });
  const svc = adminClientOr503();
  if ("error" in svc) return NextResponse.json({ error: svc.error }, { status: svc.status });
  const admin = svc.admin;

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const user_id = String(body.user_id || "");
  if (!user_id) return NextResponse.json({ error: "Choose a login to remove." }, { status: 400 });
  if (user_id === gate.user.id) {
    return NextResponse.json({ error: "You cannot remove your own login. Ask another admin to do it." }, { status: 400 });
  }

  // Deleting the auth user removes the profile row with it (foreign key cascade).
  // A person who already has purchases recorded cannot be deleted, because
  // those purchases point at their profile — the database refuses, and the
  // message below explains that instead of pretending it is a random failure.
  const { error } = await admin.auth.admin.deleteUser(user_id);
  if (error) return NextResponse.json({ error: "Could not remove the login. If this person already has purchases recorded under their name, the login has to stay so those records remain correct." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
