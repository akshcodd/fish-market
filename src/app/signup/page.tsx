"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, Anchor, User, Building2, Phone, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function SignupPage() {
    const [role, setRole] = useState<"customer" | "partner">("customer");
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        shopName: "",
        password: "",
        terms: false
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.terms) {
            setError("You must agree to the terms and conditions");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    name: formData.name,
                    role: role === "partner" ? "RETAILER" : "CUSTOMER"
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to sign up");
            }

            // If partner, handle retailer registration
            if (role === "partner") {
                // Auto login first to get session
                const loginRes = await signIn("credentials", {
                    email: formData.email,
                    password: formData.password,
                    redirect: false,
                });

                if (loginRes?.ok) {
                    await fetch("/api/retailers/register", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            storeName: formData.shopName,
                            storeDescription: `Fresh seafood store by ${formData.name}`,
                        }),
                    });
                }
            }

            setSuccess(true);
            setTimeout(() => {
                router.push("/login");
            }, 2000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-6 py-12 bg-gradient-to-br from-background via-ocean-teal/5 to-background">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl glassmorphism p-8 md:p-12 rounded-[40px] shadow-2xl relative overflow-hidden"
            >
                <div className="text-center mb-10">
                    <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
                        <div className="bg-ocean-deep p-2 rounded-lg group-hover:rotate-12 transition-transform">
                            <Anchor className="text-white w-5 h-5" />
                        </div>
                        <span className="text-xl font-bold text-ocean-deep">PM Bazaar</span>
                    </Link>
                    <h1 className="text-3xl font-black text-ocean-deep mb-2">Create Account</h1>
                    <p className="text-foreground/60">Join the freshest seafood community</p>
                </div>

                {/* Role Selector */}
                <div className="flex bg-gray-100 p-1 rounded-2xl mb-8 max-w-sm mx-auto">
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
                        onClick={() => router.push("/partner/register")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${role === "partner"
                            ? "bg-ocean-teal text-white shadow-lg shadow-ocean-teal/20"
                            : "text-foreground/40 hover:text-foreground/60"
                            }`}
                    >
                        <Building2 className="w-5 h-5" />
                        Partner
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {error && (
                        <div className="md:col-span-2 bg-red-50 text-red-500 p-4 rounded-2xl text-sm font-bold border border-red-100 italic">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="md:col-span-2 bg-green-50 text-green-600 p-4 rounded-2xl text-sm font-bold border border-green-100 flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5" />
                            Account created successfully! Redirecting to login...
                        </div>
                    )}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-ocean-deep ml-1">Full Name</label>
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-ocean-teal transition-colors" />
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="John Doe"
                                className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:border-ocean-teal outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-ocean-deep ml-1">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-ocean-teal transition-colors" />
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="john@example.com"
                                className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:border-ocean-teal outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-ocean-deep ml-1">Phone Number</label>
                        <div className="relative group">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-ocean-teal transition-colors" />
                            <input
                                type="tel"
                                required
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="+91 98765 43210"
                                className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:border-ocean-teal outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    {role === "partner" && (
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-ocean-deep ml-1">Shop Name</label>
                            <div className="relative group">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-ocean-teal transition-colors" />
                                <input
                                    type="text"
                                    required
                                    value={formData.shopName}
                                    onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                                    placeholder="Green Shore Seafoods"
                                    className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:border-ocean-teal outline-none transition-all font-medium"
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-ocean-deep ml-1">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-ocean-teal transition-colors" />
                            <input
                                type="password"
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                placeholder="••••••••"
                                className="w-full bg-white border-2 border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:border-ocean-teal outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="md:col-span-2 flex items-center gap-3 ml-1">
                        <input
                            type="checkbox"
                            id="terms"
                            required
                            checked={formData.terms}
                            onChange={(e) => setFormData({ ...formData, terms: e.target.checked })}
                            className="w-5 h-5 rounded-md border-2 border-gray-200 text-ocean-teal focus:ring-ocean-teal"
                        />
                        <label htmlFor="terms" className="text-sm text-foreground/60 font-medium">
                            I agree to the <Link href="#" className="text-ocean-teal font-bold hover:underline">Terms & Conditions</Link>
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || success}
                        className={`md:col-span-2 w-full py-4 rounded-2xl font-bold text-lg text-white shadow-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-50 ${role === "customer" ? "bg-ocean-deep shadow-ocean-deep/20" : "bg-ocean-teal shadow-ocean-teal/20"
                            }`}
                    >
                        {loading ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                            <>
                                Create {role === "customer" ? "Customer" : "Partner"} Account
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-glass-border pt-8">
                    <p className="text-foreground/60 font-medium">
                        Already have an account?{" "}
                        <Link href="/login" className="text-ocean-teal font-bold hover:underline">
                            Log in instead
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
