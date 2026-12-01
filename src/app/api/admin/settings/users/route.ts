import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { requireAdmin, logAdminActivity } from "@/lib/admin/guard";

// POST: Create a new Admin or Staff user
export async function POST(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and temporary password are required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const existing = await db.adminUser.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An admin account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const assignedRole = role === "STAFF" ? "STAFF" : "ADMIN";

    const newAdmin = await db.adminUser.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        passwordHash,
        role: assignedRole,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await logAdminActivity({
      adminId: guard.user.id,
      action: "CREATE_ADMIN_USER",
      targetType: "AdminUser",
      targetId: newAdmin.id,
      details: { email: cleanEmail, role: assignedRole },
    });

    return NextResponse.json({
      success: true,
      admin: newAdmin,
      message: "Admin account created successfully.",
    });
  } catch (error: any) {
    console.error("Create admin error:", error);
    return NextResponse.json(
      { error: "Failed to create administrator account." },
      { status: 500 }
    );
  }
}

// PATCH: Update admin user (role, active status, or reset password)
export async function PATCH(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN"] });
  if (!guard.authorized) return guard.response;

  try {
    const { id, action, isActive, role, newPassword } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "Admin ID is required." }, { status: 400 });
    }

    const targetAdmin = await db.adminUser.findUnique({ where: { id } });
    if (!targetAdmin) {
      return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
    }

    // TOGGLE ACTIVE STATUS
    if (action === "TOGGLE_ACTIVE") {
      // Prevent deactivating own account
      if (id === guard.user.id) {
        return NextResponse.json(
          { error: "You cannot deactivate your own administrative account." },
          { status: 400 }
        );
      }

      const updated = await db.adminUser.update({
        where: { id },
        data: { isActive: Boolean(isActive) },
        select: { id: true, name: true, email: true, role: true, isActive: true },
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: updated.isActive ? "ACTIVATE_ADMIN" : "DEACTIVATE_ADMIN",
        targetType: "AdminUser",
        targetId: id,
      });

      return NextResponse.json({
        success: true,
        admin: updated,
        message: `Admin account has been ${updated.isActive ? "activated" : "deactivated"}.`,
      });
    }

    // CHANGE ROLE
    if (action === "CHANGE_ROLE") {
      const newRole = role === "STAFF" ? "STAFF" : "ADMIN";

      if (id === guard.user.id && newRole !== "ADMIN") {
        return NextResponse.json(
          { error: "You cannot demote your own admin account." },
          { status: 400 }
        );
      }

      const updated = await db.adminUser.update({
        where: { id },
        data: { role: newRole },
        select: { id: true, name: true, email: true, role: true, isActive: true },
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: "CHANGE_ADMIN_ROLE",
        targetType: "AdminUser",
        targetId: id,
        details: { newRole },
      });

      return NextResponse.json({
        success: true,
        admin: updated,
        message: `Admin role updated to ${newRole}.`,
      });
    }

    // RESET PASSWORD
    if (action === "RESET_PASSWORD") {
      if (!newPassword || newPassword.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters long." },
          { status: 400 }
        );
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);
      await db.adminUser.update({
        where: { id },
        data: { passwordHash },
      });

      await logAdminActivity({
        adminId: guard.user.id,
        action: "RESET_ADMIN_PASSWORD",
        targetType: "AdminUser",
        targetId: id,
      });

      return NextResponse.json({
        success: true,
        message: `Password reset successfully for ${targetAdmin.email}.`,
      });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error: any) {
    console.error("Admin user update error:", error);
    return NextResponse.json(
      { error: "Failed to update administrator account." },
      { status: 500 }
    );
  }
}

