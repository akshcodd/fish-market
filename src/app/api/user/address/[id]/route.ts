import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const addressId = id;

        // Verify the address belongs to the user
        const address = await prisma.address.findFirst({
            where: {
                id: addressId,
                userId: session.user.id
            }
        });

        if (!address) {
            return NextResponse.json({ error: "Address not found" }, { status: 404 });
        }

        // Delete the address
        await prisma.address.delete({
            where: { id: addressId }
        });

        return NextResponse.json({ message: "Address deleted successfully" });
    } catch (error) {
        console.error("Delete address error:", error);
        return NextResponse.json({ error: "Failed to delete address" }, { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const addressId = id;
        const body = await req.json();
        const { street, city, state, zipCode, country, isDefault } = body;

        // Verify the address belongs to the user
        const address = await prisma.address.findFirst({
            where: {
                id: addressId,
                userId: session.user.id
            }
        });

        if (!address) {
            return NextResponse.json({ error: "Address not found" }, { status: 404 });
        }

        // If setting as default, unset other defaults
        if (isDefault) {
            await prisma.address.updateMany({
                where: {
                    userId: session.user.id,
                    isDefault: true,
                    NOT: { id: addressId }
                },
                data: { isDefault: false }
            });
        }

        // Update the address
        const updatedAddress = await prisma.address.update({
            where: { id: addressId },
            data: {
                street,
                city,
                state,
                zipCode,
                country,
                isDefault: isDefault ?? address.isDefault
            }
        });

        return NextResponse.json(updatedAddress);
    } catch (error) {
        console.error("Update address error:", error);
        return NextResponse.json({ error: "Failed to update address" }, { status: 500 });
    }
}
