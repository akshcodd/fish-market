import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getNextNumericId } from "@/lib/id-utils";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const {
            email,
            password,
            name,
            storeName,
            storeDescription,
            phone,
            pickupAddress,
            district
        } = body;

        // 1. Basic Validation
        if (!email || !password || !name || !storeName) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 2. Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json({ error: "User with this email already exists. Please log in first." }, { status: 400 });
        }

        // 3. Start Transaction
        const hashedPassword = await bcrypt.hash(password, 10);
        const nextUserNumericId = await getNextNumericId("user");
        const nextRetailerNumericId = await getNextNumericId("retailer");

        const result = await prisma.$transaction(async (tx) => {
            // Create User
            const user = await tx.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    name,
                    role: "RETAILER",
                    numericId: nextUserNumericId,
                },
            });

            // Create Retailer Profile
            const retailer = await tx.retailer.create({
                data: {
                    userId: user.id,
                    storeName,
                    storeDescription,
                    phone,
                    pickupAddress,
                    district,
                    registrationFeePaid: true, // Mocking successful payment
                    numericId: nextRetailerNumericId,
                },
            });

            return { user, retailer };
        });

        // Omit sensitive data
        const { password: _, ...userWithoutPassword } = result.user;

        return NextResponse.json({
            message: "Retailer registered successfully",
            user: userWithoutPassword,
            retailer: result.retailer
        }, { status: 201 });

    } catch (error: any) {
        console.error("❌ Full Registration Error:", error);
        return NextResponse.json({ error: "Failed to complete registration" }, { status: 500 });
    }
}
