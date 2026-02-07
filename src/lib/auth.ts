import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    adapter: PrismaAdapter(prisma) as any,
    session: {
        strategy: "jwt",
    },
    providers: [
        Credentials({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) return null;

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email as string },
                });

                if (!user || !user.password) return null;

                const isValid = await bcrypt.compare(
                    credentials.password as string,
                    user.password
                );

                if (!isValid) return null;

                // OTP Verification
                if ((user as any).otpEnabled) {
                    const otp = (credentials as any).otp;
                    if (!otp) {
                        // If password is valid but OTP is missing, we still return null 
                        // as the full auth isn't complete.
                        return null;
                    }

                    const otpRecord = await (prisma as any).otp.findFirst({
                        where: {
                            email: user.email,
                            code: otp,
                            expiresAt: { gt: new Date() },
                        },
                    });

                    if (!otpRecord) return null;

                    // Clean up OTP after use
                    await (prisma as any).otp.deleteMany({
                        where: { email: user.email },
                    });
                }

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                };
            },
        }),
    ],
});
