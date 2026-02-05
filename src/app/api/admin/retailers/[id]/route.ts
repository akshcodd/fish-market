import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const updateRetailerSchema = z.object({
    storeName: z.string().min(2).optional(),
    storeDescription: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    pickupAddress: z.string().optional(),
    district: z.string().optional(),
    bankName: z.string().optional(),
    bankAccountName: z.string().optional(),
    bankAccountNumber: z.string().optional(),
    ifscCode: z.string().optional(),
    registrationFeePaid: z.boolean().optional(),
    numericId: z.number().optional(),
});

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();
        if (session?.user?.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const retailer = await prisma.retailer.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        // @ts-ignore - numericId added via schema but client might be stale in IDE
                        numericId: true,
                    }
                },
                products: {
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer not found" }, { status: 404 });
        }

        return NextResponse.json(retailer);
    } catch (error) {
        console.error("Fetch retailer error:", error);
        return NextResponse.json({ error: "Failed to fetch retailer" }, { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();
        if (session?.user?.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const validated = updateRetailerSchema.parse(body);

        const updatedRetailer = await prisma.retailer.update({
            where: { id },
            data: validated
        });

        return NextResponse.json(updatedRetailer);
    } catch (error) {
        console.error("Update retailer error:", error);
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: "Invalid data", details: error.issues }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to update retailer" }, { status: 500 });
    }
}
