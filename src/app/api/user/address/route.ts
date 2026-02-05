import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const addresses = await prisma.address.findMany({
            where: { userId: session.user.id },
            orderBy: { isDefault: 'desc' }
        });

        return NextResponse.json(addresses);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch addresses" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { street, city, state, zipCode, country, isDefault } = body;

        if (isDefault) {
            // Unset previous default
            await prisma.address.updateMany({
                where: { userId: session.user.id, isDefault: true },
                data: { isDefault: false }
            });
        }

        const address = await prisma.address.create({
            data: {
                userId: session.user.id,
                street,
                city,
                state,
                zipCode,
                country,
                isDefault: isDefault || false
            }
        });

        return NextResponse.json(address);
    } catch (error) {
        return NextResponse.json({ error: "Failed to create address" }, { status: 500 });
    }
}
