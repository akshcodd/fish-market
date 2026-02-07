"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, Anchor, User, Building2, Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [role, setRole] = useState<"customer" | "partner">("customer");
    const [step, setStep] = useState<"credentials" | "otp">("credentials");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (step === "credentials") {
                const response = await fetch("/api/auth/otp/send", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password }),
                });

                const data = await response.json();

                if (!response.ok) {
                    setError(data.error || "Invalid email or password");
                    setLoading(false);
                    return;
                }

                if (data.skipOtp) {
                    const result = await signIn("credentials", {
                        email,
                        password,
                        redirect: false,
                    });

                    if (result?.error) {
                        setError("Invalid email or password");
                    } else {
                        router.push(role === "partner" ? "/retailer/dashboard" : "/market");
                        router.refresh();
                    }
                } else {
                    setStep("otp");
                }
            } else {
                const result = await signIn("credentials", {
                    email,
                    password,
                    otp,
                    redirect: false,
                });

                if (result?.error) {
                    setError("Invalid OTP. Please try again.");
                } else {
                    router.push(role === "partner" ? "/retailer/dashboard" : "/market");
                    router.refresh();
                }
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 md:px-6 py-12 bg-gradient-to-br from-background via-ocean-teal/5 to-background">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-lg glassmorphism p-6 md:p-12 rounded-[40px] shadow-2xl relative overflow-hidden"
            >
                {/* Background Accent */}
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-ocean-teal/10 rounded-full blur-3xl -z-10" />

                <div className="text-center mb-10">
                    <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
                        <div className="bg-ocean-deep p-2 rounded-lg group-hover:rotate-12 transition-transform">
                            <Anchor className="text-white w-5 h-5" />
                        </div>
                        <span className="text-xl font-bold text-ocean-deep">PM Bazaar</span>
                    </Link>
                    <h1 className="text-3xl font-black text-ocean-deep mb-2">Welcome Back</h1>
                    <p className="text-foreground/60">Sign in to continue your seafood journey</p>
                </div>

                {/* Role Selector */}
                <div className="flex bg-gray-100 p-1 rounded-2xl mb-8">
                    <button
                        onClick={() => setRole("customer")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${role === "customer"
                            ? "bg-white text-ocean-deep shadow-lg"
                            : "text-foreground/40 hover:text-foreground/60"
                            }`}
                    >
                        <User className="w-5 h-5" />
                        Customer
                    </button>
                    <button
                        onClick={() => setRole("partner")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${role === "partner"
                            ? "bg-ocean-teal text-white shadow-lg shadow-ocean-teal/20"
                            : "text-foreground/40 hover:text-foreground/60"
                            }`}
                    >
                        <Building2 className="w-5 h-5" />
                        Partner
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-100 italic">
                            {error}
                        </div>
                    )}

                    {step === "credentials" ? (
                        <>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-ocean-deep ml-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-ocean-teal transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@example.com"
                                        className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:border-ocean-teal outline-none transition-all font-medium"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between ml-1">
                                    <label className="text-sm font-bold text-ocean-deep">Password</label>
                                    <Link href="#" className="text-xs font-bold text-ocean-teal hover:underline">
                                        Forgot?
                                    </Link>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-ocean-teal transition-colors" />
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:border-ocean-teal outline-none transition-all font-medium"
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-ocean-deep ml-1">Enter 6-digit OTP</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-ocean-teal transition-colors" />
                                <input
                                    type="text"
                                    required
                                    maxLength={6}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    placeholder="000000"
                                    className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:border-ocean-teal outline-none transition-all font-medium tracking-[0.5em] text-center text-xl"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => setStep("credentials")}
                                className="text-xs font-bold text-ocean-teal hover:underline ml-1"
                            >
                                ← Back to password
                            </button>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-4 rounded-2xl font-bold text-lg text-white shadow-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-50 ${role === "customer" ? "bg-ocean-deep shadow-ocean-deep/20" : "bg-ocean-teal shadow-ocean-teal/20"
                            }`}
                    >
                        {loading ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                            <>
                                {step === "credentials" ? `Login as ${role === "customer" ? "Customer" : "Partner"}` : "Verify OTP"}
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-foreground/60 font-medium">
                        Don't have an account?{" "}
                        <Link href="/signup" className="text-ocean-teal font-bold hover:underline">
                            Sign up now
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
