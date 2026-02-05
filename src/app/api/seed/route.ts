import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
    try {
        console.log("🌱 API Seeding started...");

        // 1. Create Default Admin/Retailer
        const hashedPassword = await bcrypt.hash("password123", 10);

        await prisma.user.upsert({
            where: { email: "admin@pmbazaar.com" },
            update: {},
            create: {
                email: "admin@pmbazaar.com",
                name: "Admin User",
                password: hashedPassword,
                role: "ADMIN",
            },
        });

        const vendorUser = await prisma.user.upsert({
            where: { email: "vendor@pmbazaar.com" },
            update: {},
            create: {
                email: "vendor@pmbazaar.com",
                name: "Ocean Fresh Vendor",
                password: hashedPassword,
                role: "RETAILER",
            },
        });

        await prisma.retailer.upsert({
            where: { userId: vendorUser.id },
            update: {},
            create: {
                userId: vendorUser.id,
                storeName: "Pushkar Maachhalo Bazaar",
                storeDescription: "The most trusted name in fresh fish and seafood.",
                registrationFeePaid: true,
            },
        });

        // 2. Create Categories
        const categoriesData = [
            { name: "Freshwater Fish", icon: "🐟", count: "120+ Items" },
            { name: "Sea Food", icon: "🦞", count: "89+ Items" },
            { name: "Shellfish", icon: "🦐", count: "45+ Items" },
            { name: "Exotic Catch", icon: "🦈", count: "32+ Items" },
        ];

        const categories = [];
        for (const cat of categoriesData) {
            const createdCat = await prisma.category.upsert({
                where: { name: cat.name },
                update: { icon: cat.icon, count: cat.count },
                create: { name: cat.name, icon: cat.icon, count: cat.count },
            });
            categories.push(createdCat);
        }

        // 3. Create Bot Users & Stores
        const botStores = [
            { name: "Maritime Catch", owner: "James Wilson", email: "james@bot.pmbazaar.com" },
            { name: "Aqua Pure", owner: "Sarah Chen", email: "sarah@bot.pmbazaar.com" },
            { name: "Blue Lagoon", owner: "Robert Miller", email: "robert@bot.pmbazaar.com" },
            { name: "Coral Reef Delights", owner: "Elena Rodriguez", email: "elena@bot.pmbazaar.com" },
            { name: "Deep Sea Harvest", owner: "David Smith", email: "david@bot.pmbazaar.com" }
        ];

        const botProductsTemplate = [
            { name: "Atlantic Mackerel", desc: "Fresh oily fish, perfect for smoking.", price: 299, cat: "Sea Food" },
            { name: "King Crab Legs", desc: "Succulent jumbo crab legs from cold waters.", price: 2499, cat: "Shellfish" },
            { name: "Sardines in Brine", desc: "Premium Mediterranean sardines.", price: 149, cat: "Sea Food" },
            { name: "Black Pomfret", desc: "Whole fresh pomfret, firm texture.", price: 599, cat: "Freshwater Fish" },
            { name: "Scallops on Shell", desc: "Sweet, buttery scallops from the bay.", price: 1299, cat: "Shellfish" }
        ];

        for (const store of botStores) {
            const user = await prisma.user.upsert({
                where: { email: store.email },
                update: {},
                create: {
                    email: store.email,
                    name: store.owner,
                    password: hashedPassword,
                    role: "RETAILER",
                },
            });

            const retailer = await prisma.retailer.upsert({
                where: { userId: user.id },
                update: {},
                create: {
                    userId: user.id,
                    storeName: store.name,
                    storeDescription: `Premium selection by ${store.owner}`,
                    registrationFeePaid: true,
                    averageRating: 4 + Math.random(),
                    totalReviews: Math.floor(Math.random() * 100),
                },
            });

            // Add 2 products for each bot
            for (let i = 0; i < 2; i++) {
                const randProd = botProductsTemplate[Math.floor(Math.random() * botProductsTemplate.length)];
                const category = categories.find(c => c.name === randProd.cat);
                if (category) {
                    await prisma.product.create({
                        data: {
                            name: `${randProd.name} - ${store.name}`,
                            description: randProd.desc,
                            price: randProd.price + (Math.random() * 100),
                            categoryId: category.id,
                            retailerId: retailer.id,
                            image: "/product-salmon.png",
                            stock: 50
                        }
                    });
                }
            }
        }

        // 4. Create 5 Manual Merchant Accounts as requested
        const manualMerchants = [
            { name: "Pushkar Fish Emporium", owner: "Pushkar Gupta", email: "pushkar@merchant.com" },
            { name: "Koliwada Fresh", owner: "Rohan Patil", email: "rohan@merchant.com" },
            { name: "Oceanic Delights", owner: "Meera Iyer", email: "meera@merchant.com" },
            { name: "Coastal Catch", owner: "Sunil D'Souza", email: "sunil@merchant.com" },
            { name: "Seafood Junction", owner: "Anita Sharma", email: "anita@merchant.com" }
        ];

        const merchantProducts = [
            { name: "Vanjaram (King Fish)", desc: "Fresh premium king fish steaks.", price: 850, cat: "Sea Food" },
            { name: "Tiger Prawns", desc: "Extra large juicy tiger prawns.", price: 950, cat: "Shellfish" },
            { name: "Pomfret (White)", desc: "Export quality white pomfret.", price: 750, cat: "Sea Food" },
            { name: "Rohu Fish", desc: "Freshwater rohu, thick cuts.", price: 350, cat: "Freshwater Fish" },
            { name: "Catla Fish", desc: "Farm fresh catla fish.", price: 320, cat: "Freshwater Fish" }
        ];

        for (const merchant of manualMerchants) {
            const user = await prisma.user.upsert({
                where: { email: merchant.email },
                update: {},
                create: {
                    email: merchant.email,
                    name: merchant.owner,
                    password: hashedPassword,
                    role: "RETAILER",
                },
            });

            const retailer = await prisma.retailer.upsert({
                where: { userId: user.id },
                update: {},
                create: {
                    userId: user.id,
                    storeName: merchant.name,
                    storeDescription: `Authentic selection by ${merchant.owner}`,
                    registrationFeePaid: true,
                    averageRating: 4.5,
                    totalReviews: 25,
                },
            });

            // Add products for each manual merchant
            for (const prod of merchantProducts) {
                const category = categories.find(c => c.name === prod.cat);
                if (category) {
                    await prisma.product.create({
                        data: {
                            name: `${prod.name} - ${merchant.name}`,
                            description: prod.desc,
                            price: prod.price,
                            categoryId: category.id,
                            retailerId: retailer.id,
                            image: "/product-salmon.png",
                            stock: 100
                        }
                    });
                }
            }
        }

        return NextResponse.json({ message: "Seeding completed successfully" });
    } catch (error) {
        console.error("❌ API Seeding failed:", error);
        return NextResponse.json({
            error: "Seeding failed",
            details: error instanceof Error ? error.message : String(error)
        }, { status: 500 });
    }
}
