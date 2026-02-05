import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();
        // strict admin check - in a real app, role would be ADMIN
        // for this demo we might check if email matches a specific admin email or just 'RETAILER' for now if ADMIN role isn't fully separated
        // Let's assume we check for 'ADMIN' role which we defined in schema, but for now allow RETAILER to see for demo purposes or strictly ADMIN if we seeded one.
        // Let's stick to the schema: role "ADMIN".

        if (!session?.user?.id || session.user.role !== "ADMIN") {
            // fallback for demo: if no admin exists, maybe allow retailers? No, let's keep it secure.
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const [
            totalUsers,
            totalRetailers,
            totalOrders,
            totalRevenue,
            pendingRetailers
        ] = await Promise.all([
            prisma.user.count(),
            prisma.retailer.count(),
            prisma.order.count(),
            prisma.order.aggregate({
                _sum: { totalAmount: true }
            }),
            prisma.retailer.findMany({
                where: { registrationFeePaid: false }, // assuming this flag implies pending verification or similar logic
                include: { user: true }
            })
        ]);

        return NextResponse.json({
            totalUsers,
            totalRetailers,
            totalOrders,
            totalRevenue: totalRevenue._sum.totalAmount || 0,
            pendingRetailers
        });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch admin stats" }, { status: 500 });
    }
}
