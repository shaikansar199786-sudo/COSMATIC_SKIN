const { PrismaClient } = require('../src/generated/client2');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Simple .env parser without external dependencies
try {
  const envPath = path.resolve(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        let value = match[2] || '';
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
        process.env[match[1]] = value.trim();
      }
    }
  }
} catch (e) {}

const db = new PrismaClient();

async function main() {
  console.log("Seeding separated AdminUser and cleaning customer table...");

  const adminEmail = "admin@ozelis.com";
  const seedPassword = process.env.ADMIN_SEED_PASSWORD || "AdminPassword@2026!";
  const passwordHash = bcrypt.hashSync(seedPassword, 10);

  // 1. Create or update the master AdminUser
  const admin = await db.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: "OZELIS Master Admin",
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
    create: {
      name: "OZELIS Master Admin",
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log("Created/Updated AdminUser:", { id: admin.id, email: admin.email, role: admin.role });

  // 2. Delete the old admin user from the customer User table so admin data never mixes with customer data
  const deleteResult = await db.user.deleteMany({
    where: {
      OR: [
        { phone: "9999999999" },
        { phone: "+919999999999" },
        { email: "admin@ozelis.in" },
        { email: "admin@ozelis.com" },
      ],
    },
  });

  console.log("Deleted old admin rows from customer User table:", deleteResult.count);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
