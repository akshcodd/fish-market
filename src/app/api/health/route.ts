import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
    try {
        // Test database connection and get counts
        const [userCount, productCount, orderCount, categoryCount] = await Promise.all([
            prisma.user.count(),
            prisma.product.count(),
            prisma.order.count(),
            prisma.category.count(),
        ]);

        return NextResponse.json({
            status: "✅ Backend is healthy",
            database: "Connected",
            timestamp: new Date().toISOString(),
            stats: {
                users: userCount,
                products: productCount,
                orders: orderCount,
                categories: categoryCount,
            },
            prisma: {
                adapter: "PrismaBetterSqlite3",
                database: "SQLite (dev.db)",
            },
        });
    } catch (error: any) {
        return NextResponse.json({
            status: "❌ Backend error",
            error: error.message,
            timestamp: new Date().toISOString(),
        }, { status: 500 });
    }
}
