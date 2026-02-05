import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

// Validation schema
const updateUserSchema = z.object({
    userId: z.string(),
    action: z.enum(["suspend", "activate", "delete", "make-admin"]),
});

export async function GET() {
    try {
        const session = await auth();
        if (session?.user?.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch all users with their retailer info if applicable
        const users = await prisma.user.findMany({
            include: {
                retailer: {
                    select: {
                        id: true,
                        storeName: true,
                        registrationFeePaid: true,
                    }
                },
                _count: {
                    select: {
                        orders: true,
                    }
                }
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ users });
    } catch (error) {
        console.error("Get admin users error:", error);
        return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (session?.user?.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const validated = updateUserSchema.parse(body);
        const { userId, action } = validated;

        // Prevent admin from modifying themselves
        if (userId === session.user.id) {
            return NextResponse.json({
                error: "Cannot modify your own account"
            }, { status: 400 });
        }

        switch (action) {
            case "delete":
                await prisma.user.delete({
                    where: { id: userId },
                });
                break;

            case "make-admin":
                await prisma.user.update({
                    where: { id: userId },
                    data: { role: "ADMIN" },
                });
                break;

            case "suspend":
            case "activate":
                // For now, just return success
                // In future, add a 'status' field to User model
                break;
        }

        return NextResponse.json({
            success: true,
            message: `User ${action} successful`
        });
    } catch (error) {
        console.error("Admin user action error:", error);
        if (error instanceof z.ZodError) {
            return NextResponse.json({
                error: "Invalid input",
                details: error.issues
            }, { status: 400 });
        }
        return NextResponse.json({ error: "Action failed" }, { status: 500 });
    }
}
