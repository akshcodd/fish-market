import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

// Validation schema for creating an order
const createOrderSchema = z.object({
    items: z.array(z.object({
        productId: z.string(),
        quantity: z.number().min(1),
        price: z.number().min(0), // Price at time of purchase
    })).min(1),
    totalAmount: z.number().min(0),
});

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const validated = createOrderSchema.parse(body);
        const { items, totalAmount } = validated;

        // Start a transaction to ensure data integrity
        const order = await prisma.$transaction(async (tx) => {
            // 1. Create the order
            const newOrder = await tx.order.create({
                data: {
                    userId: session.user.id,
                    totalAmount,
                    status: "PENDING",
                    items: {
                        create: items.map((item) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            price: item.price,
                        })),
                    },
                },
            });

            // 2. Update product stock and verify availability
            for (const item of items) {
                const updatedProduct = await tx.product.update({
                    where: {
                        id: item.productId,
                        stock: { gte: item.quantity } // Ensure we don't oversell
                    },
                    data: {
                        stock: {
                            decrement: item.quantity,
                        },
                    },
                });

                if (!updatedProduct) {
                    throw new Error(`Insufficient stock for product ${item.productId}`);
                }
            }

            return newOrder;
        });

        return NextResponse.json({ success: true, orderId: order.id }, { status: 201 });
    } catch (error) {
        console.error("Create order error:", error);
        if (error instanceof z.ZodError) {
            return NextResponse.json({
                error: "Invalid input",
                details: error.issues
            }, { status: 400 });
        }

        // Check for stock errors (negative stock)
        if (error instanceof Error && error.message.includes("constraint")) {
            return NextResponse.json({ error: "One or more items are out of stock" }, { status: 409 });
        }

        return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
    }
}
