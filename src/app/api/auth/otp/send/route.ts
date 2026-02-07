import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        // 1. Verify credentials
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || !user.password) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        // Check if OTP is enabled for this user
        if (!user.otpEnabled) {
            return NextResponse.json(
                { skipOtp: true },
                { status: 200 }
            );
        }

        // 2. Generate OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

        // 3. Store OTP (Upsert)
        await (prisma as any).otp.deleteMany({
            where: { email },
        });

        await (prisma as any).otp.create({
            data: {
                email,
                code: otpCode,
                expiresAt,
            },
        });

        // 4. Send OTP (Simulated)
        console.log(`[AUTH] OTP for ${email}: ${otpCode}`);

        return NextResponse.json({
            message: "OTP sent successfully",
            expiresAt,
        });

    } catch (error) {
        console.error("OTP Error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
