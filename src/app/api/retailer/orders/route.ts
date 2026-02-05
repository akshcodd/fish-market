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
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 });
        }

        // Fetch orders that contain products from this retailer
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
                user: {
                    select: {
                        name: true,
                        email: true,
                        addresses: {
                            where: { isDefault: true },
                            take: 1
                        }
                    }
                },
                items: {
                    where: {
                        product: {
                            retailerId: retailer.id
                        }
                    },
                    include: {
                        product: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        // Format for the frontend
        const formattedOrders = orders.map(order => ({
            id: order.id,
            customer: order.user.name || "Unknown",
            customerEmail: order.user.email,
            items: order.items.map(i => `${i.product.name} (x${i.quantity})`).join(", "),
            total: order.items.reduce((sum, i) => sum + (i.price * i.quantity), 0),
            status: order.status,
            date: new Date(order.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            }),
            address: order.user.addresses[0] ? `${order.user.addresses[0].street}, ${order.user.addresses[0].city}` : "N/A"
        }));

        return NextResponse.json(formattedOrders);
    } catch (error) {
        console.error("❌ Retailer orders error:", error);
        return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
    }
}
