import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const settings = await prisma.systemSetting.findUnique({
            where: { id: "global_config" }
        });

        const registrationFee = settings?.registrationFee ?? 0;

        return NextResponse.json({ registrationFee });
    } catch (error) {
        console.error("Fetch public settings error:", error);
        return NextResponse.json({ registrationFee: 0 }); // Fallback to 0 if error or not found
    }
}
