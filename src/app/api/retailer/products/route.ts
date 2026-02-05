import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== "RETAILER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const retailer = await prisma.retailer.findUnique({
            where: { userId: session.user.id },
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 });
        }

        if (!retailer.registrationFeePaid) {
            return NextResponse.json({ error: "Retailer registration is pending approval. Please contact admin." }, { status: 403 });
        }

        const products = await prisma.product.findMany({
            where: { retailerId: retailer.id },
            include: {
                category: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(products);
    } catch (error) {
        console.error("❌ Retailer products error:", error);
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id || session.user.role !== "RETAILER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const retailer = await prisma.retailer.findUnique({
            where: { userId: session.user.id },
        });

        if (!retailer) {
            return NextResponse.json({ error: "Retailer profile not found" }, { status: 404 });
        }

        if (!retailer.registrationFeePaid) {
            return NextResponse.json({ error: "Retailer registration is pending approval. Please contact admin." }, { status: 403 });
        }

        const body = await req.json();
        const { name, description, price, categoryId, image, stock } = body;

        if (!name || !price || !categoryId) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const product = await prisma.product.create({
            data: {
                name,
                description: description || "",
                price: parseFloat(price),
                categoryId,
                image: image || null,
                stock: parseInt(stock) || 0,
                retailerId: retailer.id,
            },
        });

        return NextResponse.json(product);
    } catch (error) {
        console.error("❌ Create product error:", error);
        return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
    }
}
