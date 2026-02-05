import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

// Validation schema
const verifySchema = z.object({
    retailerId: z.string(),
    status: z.enum(['approve', 'reject']),
    reason: z.string().optional(),
});

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();

        // Validate input
        const validated = verifySchema.parse(body);
        const { retailerId, status, reason } = validated;

        if (status === "approve") {
            await prisma.retailer.update({
                where: { id: retailerId },
                data: { registrationFeePaid: true }
            });

            return NextResponse.json({
                success: true,
                message: "Retailer approved successfully"
            });
        } else if (status === "reject") {
            // Get current retailer data
            const retailer = await prisma.retailer.findUnique({
                where: { id: retailerId },
                select: { storeDescription: true }
            });

            // For now, we'll just set registrationFeePaid to false
            // In future, add a status field to track PENDING/APPROVED/REJECTED
            await prisma.retailer.update({
                where: { id: retailerId },
                data: {
                    registrationFeePaid: false,
                    storeDescription: reason ? `REJECTED: ${reason}` : retailer?.storeDescription
                }
            });

            return NextResponse.json({
                success: true,
                message: "Retailer rejected"
            });
        }

        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    } catch (error) {
        console.error("Verify error:", error);
        if (error instanceof z.ZodError) {
            return NextResponse.json({
                error: "Invalid input",
                details: error.issues
            }, { status: 400 });
        }
        return NextResponse.json({ error: "Action failed" }, { status: 500 });
    }
}
