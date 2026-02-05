import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const settingsSchema = z.object({
    registrationFee: z.number().min(0),
});

export async function GET() {
    try {
        const session = await auth();
        if (session?.user?.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Find or create the global config
        // @ts-ignore - Prisma client sync issue
        let settings = await prisma.systemSetting.findUnique({
            where: { id: "global_config" }
        });

        if (!settings) {
            // @ts-ignore - Prisma client sync issue
            settings = await prisma.systemSetting.create({
                data: {
                    id: "global_config",
                    registrationFee: 0
                }
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Fetch settings error:", error);
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await auth();
        if (session?.user?.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const validated = settingsSchema.parse(body);

        // @ts-ignore - Prisma client sync issue
        const updatedSettings = await prisma.systemSetting.upsert({
            where: { id: "global_config" },
            update: {
                registrationFee: validated.registrationFee
            },
            create: {
                id: "global_config",
                registrationFee: validated.registrationFee
            }
        });

        return NextResponse.json(updatedSettings);
    } catch (error) {
        console.error("Update settings error:", error);
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: "Invalid data", details: error.issues }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
    }
}
