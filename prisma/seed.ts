import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("🌱 Starting database seed...");

    // Create Admin User
    const adminEmail = "akshnishad@gmail.com";
    const adminPassword = await bcrypt.hash("Care@1975", 10);
    const admin = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {
            password: adminPassword,
            role: "ADMIN",
        },
        create: {
            email: adminEmail,
            name: "Admin User",
            password: adminPassword,
            role: "ADMIN",
        },
    });
    console.log("✅ Admin user created:", admin.email);

    // Create Sample Categories
    const categories = [
        { name: "Fresh Fish", icon: "🐟" },
        { name: "Prawns & Shrimp", icon: "🦐" },
        { name: "Crabs", icon: "🦀" },
        { name: "Shellfish", icon: "🦪" },
    ];

    for (const cat of categories) {
        await prisma.category.upsert({
            where: { name: cat.name },
            update: {},
            create: cat,
        });
    }
    console.log("✅ Categories created");

    console.log("🎉 Seed completed successfully!");
    console.log("\n📋 Admin Credentials:");
    console.log(`   Email: ${adminEmail}`);
    console.log("   Password: Care@1975");
    console.log("\n🔗 Login at: http://localhost:3000/login");
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
