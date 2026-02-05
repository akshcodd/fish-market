const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
const db = new Database(dbPath);

async function seed() {
    try {
        console.log("🌱 Direct SQLite Seeding started...");
        const hashedPassword = await bcrypt.hash("password123", 10);
        const now = new Date().toISOString();

        // 1. Categories
        const categories = [
            { name: "Freshwater Fish", icon: "🐟", count: "120+ Items" },
            { name: "Sea Food", icon: "🦞", count: "89+ Items" },
            { name: "Shellfish", icon: "🦐", count: "45+ Items" },
            { name: "Exotic Catch", icon: "🦈", count: "32+ Items" },
        ];

        const catIds = {};
        for (const cat of categories) {
            const id = Math.random().toString(36).substring(7);
            db.prepare('INSERT OR REPLACE INTO Category (id, name, icon, count, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)').run(id, cat.name, cat.icon, cat.count, now, now);
            catIds[cat.name] = id;
        }
        console.log("✅ Categories seeded");

        // 2. Merchants (Bots + Manual)
        const merchants = [
            { name: "Pushkar Fish Emporium", owner: "Pushkar Gupta", email: "pushkar@merchant.com" },
            { name: "Koliwada Fresh", owner: "Rohan Patil", email: "rohan@merchant.com" },
            { name: "Oceanic Delights", owner: "Meera Iyer", email: "meera@merchant.com" },
            { name: "Coastal Catch", owner: "Sunil D'Souza", email: "sunil@merchant.com" },
            { name: "Seafood Junction", owner: "Anita Sharma", email: "anita@merchant.com" },
            { name: "Maritime Catch", owner: "James Wilson", email: "james@bot.pmbazaar.com" },
            { name: "Aqua Pure", owner: "Sarah Chen", email: "sarah@bot.pmbazaar.com" }
        ];

        for (const m of merchants) {
            const userId = Math.random().toString(36).substring(7);
            const retailerId = Math.random().toString(36).substring(7);

            db.prepare('INSERT OR REPLACE INTO User (id, name, email, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
                userId, m.owner, m.email, hashedPassword, "RETAILER", now, now
            );

            db.prepare('INSERT OR REPLACE INTO Retailer (id, userId, storeName, storeDescription, registrationFeePaid, averageRating, totalReviews, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
                retailerId, userId, m.name, `Premium selection by ${m.owner}`, 1, 4.5, 25, now, now
            );

            console.log(`✅ Seeded Merchant: ${m.name}`);

            // 3. Products
            const products = [
                { name: "Vanjaram (King Fish)", price: 850, cat: "Sea Food" },
                { name: "Tiger Prawns", price: 950, cat: "Shellfish" },
                { name: "Atlantic Mackerel", price: 299, cat: "Sea Food" },
                { name: "Rohu Fish", price: 350, cat: "Freshwater Fish" }
            ];

            for (const p of products) {
                const prodId = Math.random().toString(36).substring(7);
                db.prepare('INSERT INTO Product (id, name, description, price, categoryId, retailerId, stock, image, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
                    prodId, `${p.name} - ${m.name}`, "Fresh premium quality", p.price, catIds[p.cat], retailerId, 100, "/product-salmon.png", now, now
                );
            }
        }

        console.log("✨ Seeding successful!");
    } catch (e) {
        console.error("❌ Seeding failed:", e);
    } finally {
        db.close();
    }
}

seed();
