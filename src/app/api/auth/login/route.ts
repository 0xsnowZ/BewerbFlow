import { NextResponse } from "next/server";
import { z } from "zod";
import { attachSessionCookie } from "@/lib/auth/session";
import { authenticateUserWithPassword, findOrCreateDemoUser } from "@/lib/auth/users";

const LoginBodySchema = z.union([
  z.object({
    mode: z.literal("demo"),
  }),
  z.object({
    mode: z.literal("credentials").optional(),
    email: z.string().trim().email("Valid email is required"),
    password: z.string().min(1, "Password is required"),
  }),
]);

export async function POST(request: Request) {
  try {
    const parsed = LoginBodySchema.parse(await request.json());

    if ("mode" in parsed && parsed.mode === "demo") {
      if (process.env.ALLOW_DEMO_LOGIN === "false") {
        return NextResponse.json({ error: "Demo workspace login is disabled" }, { status: 403 });
      }
      const demoUser = findOrCreateDemoUser();
      const res = NextResponse.json({ user: demoUser }, { status: 200 });
      return attachSessionCookie(res, demoUser);
    }

    const creds = parsed as { email: string; password: string };
    const user = authenticateUserWithPassword({
      email: creds.email,
      password: creds.password,
    });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ user }, { status: 200 });
    return attachSessionCookie(res, user);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Login failed" },
      { status: 400 }
    );
  }
}
