import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  verifyAdminSessionToken,
  ADMIN_SESSION_COOKIE_NAME,
  AdminSessionPayload,
} from "@/lib/admin/session";
import { db } from "@/lib/db";

export interface AdminGuardResult {
  user: {
    id: string;
    name: string | null;
    email: string;
    phone?: string | null;
    role: "ADMIN" | "STAFF";
  };
  session: AdminSessionPayload;
}

export type AdminGuardResponse =
  | { authorized: true; user: AdminGuardResult["user"]; session: AdminGuardResult["session"] }
  | { authorized: false; response: NextResponse };

export async function requireAdmin(
  req?: Request,
  options?: { allowedRoles?: ("ADMIN" | "STAFF")[] }
): Promise<AdminGuardResponse> {
  const allowedRoles = options?.allowedRoles || ["ADMIN"];

  // 1. Try reading admin cookie
  let token: string | undefined;
  try {
    const cookieStore = cookies();
    token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  } catch (e) {
    // If outside standard cookies context
  }

  // 2. Try Authorization header
  if (!token && req) {
    const authHeader = req.headers.get("authorization") || req.headers.get("x-admin-token");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    } else if (authHeader) {
      token = authHeader.trim();
    }
  }

  if (!token) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Unauthorized: Admin session required." },
        { status: 401 }
      ),
    };
  }

  const session = verifyAdminSessionToken(token);
  if (!session || !session.adminId) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Unauthorized: Invalid or expired admin session." },
        { status: 401 }
      ),
    };
  }

  const admin = await db.adminUser.findUnique({
    where: { id: session.adminId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (!admin) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Admin account not found." },
        { status: 401 }
      ),
    };
  }

  if (!admin.isActive) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "This administrator account is deactivated." },
        { status: 403 }
      ),
    };
  }

  // Check role authorization
  if (!allowedRoles.includes(admin.role)) {
    return {
      authorized: false,
      response: NextResponse.json(
        {
          error: `Forbidden: Requires one of [${allowedRoles.join(", ")}], current role is ${admin.role}.`,
        },
        { status: 403 }
      ),
    };
  }

  return {
    authorized: true,
    user: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      phone: null,
      role: admin.role,
    },
    session,
  };
}

export async function ensureStaffPermission(
  user: AdminGuardResult["user"],
  pageKey: string
): Promise<NextResponse | null> {
  if (user.role === "ADMIN") return null;

  const perm = await db.pagePermission.findUnique({
    where: {
      userId_pageKey: {
        userId: user.id,
        pageKey,
      },
    },
    select: { id: true },
  });

  if (!perm) {
    return NextResponse.json(
      { error: "Forbidden: You do not have permission for this page." },
      { status: 403 }
    );
  }

  return null;
}

export async function logAdminActivity(params: {
  adminId?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: any;
}) {
  try {
    await db.adminActivityLog.create({
      data: {
        adminId: params.adminId || null,
        action: params.action,
        targetType: params.targetType,
        targetId: params.targetId || null,
        details: params.details || undefined,
      },
    });
  } catch (err) {
    console.error("Failed to log admin activity:", err);
  }
}
