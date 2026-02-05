import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== "RETAILER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const retailer = await prisma.retailer.findUnique({
            where: { userId: session.user.id }
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 });
        }

        if (!retailer.registrationFeePaid) {
            return NextResponse.json({ error: "Retailer registration is pending approval. Please contact admin." }, { status: 403 });
        }

        // Verify ownership
        const product = await prisma.product.findUnique({
            where: { id }
        });

        if (!product || product.retailerId !== retailer.id) {
            return NextResponse.json({ error: "Product not found or unauthorized" }, { status: 404 });
        }

        const body = await req.json();
        const { name, description, price, categoryId, image, stock } = body;

        const updatedProduct = await prisma.product.update({
            where: { id },
            data: {
                name: name !== undefined ? name : undefined,
                description: description !== undefined ? description : undefined,
                price: price !== undefined ? parseFloat(price) : undefined,
                categoryId: categoryId !== undefined ? categoryId : undefined,
                image: image !== undefined ? image : undefined,
                stock: stock !== undefined ? parseInt(stock) : undefined,
            },
        });

        return NextResponse.json(updatedProduct);
    } catch (error) {
        console.error("❌ Update product error:", error);
        return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== "RETAILER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const retailer = await prisma.retailer.findUnique({
            where: { userId: session.user.id }
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 });
        }

        if (!retailer.registrationFeePaid) {
            return NextResponse.json({ error: "Retailer registration is pending approval. Please contact admin." }, { status: 403 });
        }

        // Verify ownership
        const product = await prisma.product.findUnique({
            where: { id }
        });

        if (!product || product.retailerId !== retailer.id) {
            return NextResponse.json({ error: "Product not found or unauthorized" }, { status: 404 });
        }

        await prisma.product.delete({
            where: { id }
        });

        return NextResponse.json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error("❌ Delete product error:", error);
        return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
    }
}
