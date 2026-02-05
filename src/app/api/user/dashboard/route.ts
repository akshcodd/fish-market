import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch user's orders with items and products
        const orders = await prisma.order.findMany({
            where: { userId: session.user.id },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true,
                                image: true,
                                retailer: {
                                    select: {
                                        storeName: true
                                    }
                                }
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 10
        });

        // Calculate stats
        const totalSpent = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const totalOrders = orders.length;

        // Get current order (most recent non-delivered order)
        const currentOrder = orders.find(o => o.status !== 'DELIVERED') || null;

        // Get recently ordered items (last 2 orders)
        const recentItems = orders.slice(0, 2).flatMap(order =>
            order.items.map(item => ({
                name: item.product.name,
                retailer: item.product.retailer.storeName,
                price: `₹${item.price.toLocaleString()}`,
                date: new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
                img: item.product.image || '/placeholder-product-1.jpg'
            }))
        ).slice(0, 2);

        return NextResponse.json({
            orders,
            stats: {
                totalSpent,
                totalOrders,
                loyaltyPoints: Math.floor(totalSpent / 10) // 1 point per ₹10 spent
            },
            currentOrder,
            recentItems
        });
    } catch (error) {
        console.error("Get user orders error:", error);
        return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
    }
}
