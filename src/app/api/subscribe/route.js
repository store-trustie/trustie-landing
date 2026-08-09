import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("subscribers")
          .upsert({ email: cleanEmail }, { onConflict: "email" })
          .select()
          .single();

        if (error) {
          console.warn("Supabase subscribers error:", error.message);
        }
      } catch (dbErr) {
        console.warn("Subscribers DB error:", dbErr.message);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Thank you for subscribing to Trustie Insights!",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process newsletter subscription." },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("subscribers")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        return NextResponse.json({ subscribers: data });
      }
    } catch (e) {}
  }

  return NextResponse.json({ subscribers: [] });
}
