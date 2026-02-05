import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Check if user is a retailer
        if (session.user.role !== "RETAILER") {
            return NextResponse.json({ error: "Not a retailer" }, { status: 403 });
        }

        const retailer = await prisma.retailer.findUnique({
            where: { userId: session.user.id },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true
                    }
                },
                _count: {
                    select: {
                        products: true
                    }
                }
            }
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 });
        }

        return NextResponse.json(retailer);
    } catch (error) {
        console.error("Get retailer profile error:", error);
        return NextResponse.json({ error: "Failed to fetch retailer profile" }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Check if user is a retailer
        if (session.user.role !== "RETAILER") {
            return NextResponse.json({ error: "Not a retailer" }, { status: 403 });
        }

        const body = await req.json();
        const {
            storeName,
            storeDescription,
            phone,
            email,
            pickupAddress,
            district,
            profilePicture,
            bankName,
            bankAccountName,
            bankAccountNumber,
            ifscCode
        } = body;

        // Update retailer profile
        const updatedRetailer = await prisma.retailer.update({
            where: { userId: session.user.id },
            data: {
                ...(storeName && { storeName }),
                ...(storeDescription !== undefined && { storeDescription }),
                ...(phone !== undefined && { phone }),
                ...(email !== undefined && { email }),
                ...(pickupAddress !== undefined && { pickupAddress }),
                ...(district !== undefined && { district }),
                ...(profilePicture !== undefined && { profilePicture }),
                ...(bankName !== undefined && { bankName }),
                ...(bankAccountName !== undefined && { bankAccountName }),
                ...(bankAccountNumber !== undefined && { bankAccountNumber }),
                ...(ifscCode !== undefined && { ifscCode })
            }
        });

        return NextResponse.json(updatedRetailer);
    } catch (error) {
        console.error("Update retailer profile error:", error);
        return NextResponse.json({ error: "Failed to update retailer profile" }, { status: 500 });
    }
}
