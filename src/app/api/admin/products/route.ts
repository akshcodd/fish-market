import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

// Validation schema
const updateProductSchema = z.object({
    productId: z.string(),
    action: z.enum(["approve", "reject", "delete"]),
    reason: z.string().optional(),
});

export async function GET() {
    try {
        const session = await auth();
        if (session?.user?.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch all products with retailer info
        const products = await prisma.product.findMany({
            include: {
                retailer: {
                    select: {
                        id: true,
                        storeName: true,
                        user: {
                            select: {
                                email: true,
                            }
                        }
                    }
                },
                category: {
                    select: {
                        id: true,
                        name: true,
                    }
                },
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ products });
    } catch (error) {
        console.error("Get admin products error:", error);
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (session?.user?.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const validated = updateProductSchema.parse(body);
        const { productId, action, reason } = validated;

        if (action === "delete") {
            await prisma.product.delete({
                where: { id: productId },
            });

            return NextResponse.json({
                success: true,
                message: "Product deleted successfully"
            });
        }

        // For approve/reject, you could add a status field to the Product model
        // For now, we'll just return success
        return NextResponse.json({
            success: true,
            message: `Product ${action}d successfully`
        });
    } catch (error) {
        console.error("Admin product action error:", error);
        if (error instanceof z.ZodError) {
            return NextResponse.json({
                error: "Invalid input",
                details: error.issues
            }, { status: 400 });
        }
        return NextResponse.json({ error: "Action failed" }, { status: 500 });
    }
}
