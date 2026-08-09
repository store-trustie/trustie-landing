import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    const targetEmail = process.env.ADMIN_EMAIL || "store.trustie@gmail.com";
    const targetPassword = process.env.ADMIN_PASSWORD || "vuXqy4-qubdik-sedziw";

    if (
      email &&
      password &&
      email.trim().toLowerCase() === targetEmail.toLowerCase() &&
      password === targetPassword
    ) {
      const response = NextResponse.json({ success: true, message: "Authenticated successfully" });
      
      // Set secure HTTP cookie
      response.cookies.set("trustie_admin_token", "authenticated", {
        path: "/",
        httpOnly: false,
        maxAge: 86400,
        sameSite: "lax",
      });

      return response;
    }

    return NextResponse.json(
      { error: "Invalid User ID or Password. Access Denied." },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process login request." },
      { status: 500 }
    );
  }
}
