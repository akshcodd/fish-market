import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== "RETAILER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const retailer = await prisma.retailer.findUnique({
            where: { userId: session.user.id },
            include: {
                products: true,
            },
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 });
        }

        // Get orders for this retailer's products
        const orders = await prisma.order.findMany({
            where: {
                items: {
                    some: {
                        product: {
                            retailerId: retailer.id
                        }
                    }
                }
            },
            include: {
                items: {
                    include: {
                        product: true
                    }
                },
                user: true
            }
        });

        const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const activeOrders = orders.filter(o => o.status === "PENDING" || o.status === "PROCESSING").length;
        const totalProducts = retailer.products.length;

        // Simple mock for chart until we have more real data
        const salesData = [
            { name: "Mon", sales: 0 },
            { name: "Tue", sales: 0 },
            { name: "Wed", sales: 0 },
            { name: "Thu", sales: 0 },
            { name: "Fri", sales: 0 },
            { name: "Sat", sales: totalRevenue * 0.4 },
            { name: "Sun", sales: totalRevenue * 0.6 },
        ];

        return NextResponse.json({
            stats: {
                totalRevenue,
                activeOrders,
                totalProducts,
                totalCustomers: new Set(orders.map(o => o.userId)).size
            },
            recentOrders: orders.slice(0, 5),
            salesData
        });
    } catch (error) {
        console.error("❌ Retailer stats error:", error);
        return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
    }
}
