import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  emailOrPhone: z.string().trim().min(5, "Please enter your email or mobile number.").max(120),
  topic: z.string().trim().min(1).max(50).default("general"),
  message: z.string().trim().min(5, "Please enter your message.").max(2000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form submission." },
        { status: 400 }
      );
    }

    const created = await db.message.create({
      data: {
        name: parsed.data.name,
        contact: parsed.data.emailOrPhone,
        topic: parsed.data.topic,
        text: parsed.data.message,
        status: "NEW",
      },
    });

    return NextResponse.json({ success: true, id: created.id });
  } catch (error) {
    console.error("Contact POST error:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again." },
      { status: 500 }
    );
  }
}

