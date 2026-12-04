import { NextResponse } from "next/server";
import { z } from "zod";
import { attachSessionCookie } from "@/lib/auth/session";
import { createUserWithPassword } from "@/lib/auth/users";

const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(80),
  email: z.string().trim().email("Valid email address is required").max(160),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export async function POST(request: Request) {
  try {
    const body = RegisterSchema.parse(await request.json());
    const user = createUserWithPassword({
      name: body.name,
      email: body.email,
      password: body.password,
    });
    const res = NextResponse.json({ user }, { status: 201 });
    return attachSessionCookie(res, user);
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed" },
      { status: 400 }
    );
  }
}
