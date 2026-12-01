import { NextResponse } from "next/server";

export async function POST(request: Request) {
  // Placeholder API handler for authentication (login / register / session)
  return NextResponse.json({
    message: "Auth API placeholder endpoint",
    status: "ok",
  });
}

export async function GET() {
  return NextResponse.json({
    message: "Current session placeholder",
    user: null,
  });
}

