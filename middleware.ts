import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // No live Supabase yet: let the app run so the setup notice can show.
  if (!url || !anon || url.includes("your-project")) return NextResponse.next();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet: { name: string; value: string; options?: object }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const isProtected = path.startsWith("/admin") || path.startsWith("/agent") || path.startsWith("/company");
  if (!user && isProtected) {
    const r = request.nextUrl.clone(); r.pathname = "/login"; return NextResponse.redirect(r);
  }
  if (user && isProtected) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    const role = profile?.role as string | undefined;
    const allowed = (path.startsWith("/admin") && role === "admin") || (path.startsWith("/agent") && role === "agent") || (path.startsWith("/company") && role === "company");
    if (!allowed && role) {
      const r = request.nextUrl.clone(); r.pathname = role === "admin" ? "/admin" : role === "agent" ? "/agent" : "/company"; return NextResponse.redirect(r);
    }
  }
  return response;
}
export const config = { matcher: ["/admin/:path*", "/agent/:path*", "/company/:path*", "/login"] };
