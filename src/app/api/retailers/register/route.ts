import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getNextNumericId } from "@/lib/id-utils";

export async function POST(req: Request) {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { storeName, storeDescription } = body;

        // Simulate payment logic for registration fee
        const registrationFeePaid = true;

        if (!session.user?.id) {
            return NextResponse.json({ error: "User ID not found in session" }, { status: 400 });
        }

        const existingRetailer = await prisma.retailer.findUnique({
            where: { userId: session.user.id },
        });

        if (existingRetailer) {
            return NextResponse.json(existingRetailer);
        }

        const nextNumericId = await getNextNumericId("retailer");

        const retailer = await prisma.retailer.create({
            data: {
                userId: session.user.id,
                storeName,
                storeDescription,
                registrationFeePaid,
                numericId: nextNumericId,
            },
        });

        return NextResponse.json(retailer, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Failed to register retailer" }, { status: 500 });
    }
}
