"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Store,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Bell,
    CreditCard,
    Save,
    Camera,
    Loader2,
    Building,
    Hash,
    UserCheck,
    Check
} from "lucide-react";
import { uploadImage } from "@/lib/cloudinary";
import toast from "react-hot-toast";

interface RetailerProfile {
    id: string;
    storeName: string;
    storeDescription: string | null;
    phone: string | null;
    email: string | null;
    pickupAddress: string | null;
    district: string | null;
    profilePicture: string | null;
    bankName: string | null;
    bankAccountName: string | null;
    bankAccountNumber: string | null;
    ifscCode: string | null;
    user: {
        name: string | null;
        email: string;
    };
    _count: {
        products: number;
    };
}

export default function RetailerSettings() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [profile, setProfile] = useState<RetailerProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const [formData, setFormData] = useState({
        storeName: "",
        storeDescription: "",
        phone: "",
        email: "",
        pickupAddress: "",
        district: "",
        bankName: "",
        bankAccountName: "",
        bankAccountNumber: "",
        ifscCode: ""
    });

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        } else if (status === "authenticated") {
            if (session?.user?.role !== "RETAILER") {
                router.push("/dashboard");
            } else {
                fetchProfile();
            }
        }
    }, [status, session, router]);

    const fetchProfile = async () => {
        try {
            const res = await fetch("/api/retailer/profile");
            if (res.ok) {
                const data = await res.json();
                setProfile(data);
                setFormData({
                    storeName: data.storeName || "",
                    storeDescription: data.storeDescription || "",
                    phone: data.phone || "",
                    email: data.email || "",
                    pickupAddress: data.pickupAddress || "",
                    district: data.district || "",
                    bankName: data.bankName || "",
                    bankAccountName: data.bankAccountName || "",
                    bankAccountNumber: data.bankAccountNumber || "",
                    ifscCode: data.ifscCode || ""
                });
            } else {
                showNotification('error', 'Failed to load profile');
            }
        } catch (error) {
            console.error("Fetch profile error:", error);
            showNotification('error', 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        if (type === 'success') toast.success(message);
        else toast.error(message);
        setTimeout(() => setNotification(null), 3000);
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setSaving(true);
        try {
            const url = await uploadImage(file);
            const res = await fetch("/api/retailer/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ profilePicture: url })
            });

            if (res.ok) {
                await fetchProfile();
                showNotification('success', 'Profile photo updated');
            } else {
                showNotification('error', 'Failed to update photo');
            }
        } catch (error: any) {
            console.error("Upload error:", error);
            showNotification('error', error.message || 'Failed to upload image');
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch("/api/retailer/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                await fetchProfile();
                showNotification('success', 'Settings saved successfully');
            } else {
                showNotification('error', 'Failed to save settings');
            }
        } catch (error: any) {
            console.error("Save error:", error);
            showNotification('error', error.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-ocean-teal" />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-foreground/50">Profile not found</p>
            </div>
        );
    }

    return (
        <main className="p-10 bg-white/40 min-h-screen">
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className={`fixed top-24 right-6 z-50 px-6 py-4 rounded-2xl shadow-xl ${notification.type === 'success'
                            ? 'bg-green-500 text-white'
                            : 'bg-red-500 text-white'
                            }`}
                    >
                        {notification.message}
                    </motion.div>
                )}
            </AnimatePresence>

            <header className="mb-12">
                <h1 className="text-4xl font-black text-ocean-deep mb-2">
                    Store <span className="text-ocean-teal italic">Settings</span>
                </h1>
                <p className="text-foreground/50 font-medium">Customize your brand presence and preferences.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left Column: Profile Card & Security */}
                <section className="lg:col-span-1 flex flex-col gap-8">
                    <div className="glass-card p-8 flex flex-col items-center text-center">
                        <div className="relative mb-6">
                            <div className="w-32 h-32 rounded-[40px] overflow-hidden border-4 border-white shadow-2xl bg-ocean-teal/10 flex items-center justify-center">
                                {profile.profilePicture ? (
                                    <img src={profile.profilePicture} alt="store" className="w-full h-full object-cover" />
                                ) : (
                                    <Store className="w-16 h-16 text-ocean-teal/40" />
                                )}
                            </div>
                            <input
                                type="file"
                                id="photo-upload"
                                className="hidden"
                                accept="image/*"
                                onChange={handlePhotoUpload}
                            />
                            <button
                                onClick={() => document.getElementById('photo-upload')?.click()}
                                className="absolute -bottom-2 -right-2 bg-ocean-deep text-white p-3 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"
                            >
                                <Camera className="w-5 h-5" />
                            </button>
                        </div>
                        <h3 className="text-2xl font-black text-ocean-deep mb-1">{profile.storeName}</h3>
                        <p className="text-ocean-teal font-black text-xs uppercase tracking-[0.3em] mb-6 font-mono">Premium Partner</p>
                        <div className="flex gap-4 w-full pt-6 border-t border-gray-50">
                            <div className="flex-1">
                                <div className="text-xl font-black text-ocean-deep">4.9</div>
                                <div className="text-[10px] font-bold text-foreground/30 uppercase">Rating</div>
                            </div>
                            <div className="w-px bg-gray-100" />
                            <div className="flex-1">
                                <div className="text-xl font-black text-ocean-deep">{profile._count.products}</div>
                                <div className="text-[10px] font-bold text-foreground/30 uppercase">Products</div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8">
                        <h4 className="font-black text-ocean-deep mb-6 uppercase tracking-widest text-xs">Security Status</h4>
                        <div className="flex items-center gap-4 p-4 rounded-2xl bg-green-50 text-green-700">
                            <ShieldCheck className="w-6 h-6 shrink-0" />
                            <div>
                                <p className="text-sm font-black">Verified Identity</p>
                                <p className="text-[10px] opacity-70">Your account is fully secured and verified.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Right Column: Information Forms */}
                <section className="lg:col-span-2 flex flex-col gap-10">
                    <div className="glass-card p-10">
                        <h3 className="text-2xl font-black text-ocean-deep mb-8 flex items-center gap-3">
                            <Store className="w-6 h-6 text-ocean-teal" />
                            General Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">Store Name</label>
                                <input
                                    type="text"
                                    value={formData.storeName}
                                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                                    className="bg-gray-50 border-none rounded-2xl p-4 outline-none ring-2 ring-transparent focus:ring-ocean-teal/20 transition-all font-bold"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">Contact Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        placeholder="+91 98765 43210"
                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 outline-none font-bold"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 w-5 h-5" />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="hello@yourstore.com"
                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 outline-none font-bold"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">Pick-up Address</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-4 text-foreground/30 w-5 h-5" />
                                    <textarea
                                        rows={3}
                                        value={formData.pickupAddress}
                                        onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                                        placeholder="Your store pickup address"
                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 outline-none font-bold resize-none"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">District</label>
                                <input
                                    type="text"
                                    value={formData.district}
                                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                    placeholder="e.g. South Goa"
                                    className="w-full bg-gray-50 border-none rounded-2xl p-4 outline-none font-bold"
                                />
                            </div>
                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">Store Description</label>
                                <textarea
                                    rows={3}
                                    value={formData.storeDescription}
                                    onChange={(e) => setFormData({ ...formData, storeDescription: e.target.value })}
                                    placeholder="Tell customers about your store..."
                                    className="w-full bg-gray-50 border-none rounded-2xl p-4 outline-none font-bold resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-10">
                        <h3 className="text-2xl font-black text-ocean-deep mb-8 flex items-center gap-3">
                            <CreditCard className="w-6 h-6 text-ocean-teal" />
                            Bank Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">Bank Name</label>
                                <div className="relative">
                                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={formData.bankName}
                                        onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                        placeholder="State Bank of India"
                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 outline-none font-bold"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">Account Holder Name</label>
                                <div className="relative">
                                    <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={formData.bankAccountName}
                                        onChange={(e) => setFormData({ ...formData, bankAccountName: e.target.value })}
                                        placeholder="John Doe"
                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 outline-none font-bold"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">Account Number</label>
                                <div className="relative">
                                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={formData.bankAccountNumber}
                                        onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                                        placeholder="000000000000"
                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 outline-none font-bold"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-black text-ocean-deep uppercase tracking-widest opacity-40">IFSC Code</label>
                                <div className="relative">
                                    <Check className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={formData.ifscCode}
                                        onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
                                        placeholder="SBIN0001234"
                                        className="w-full bg-gray-50 border-none rounded-2xl p-4 pl-12 outline-none font-bold uppercase"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-6 mb-10">
                        <button
                            onClick={() => {
                                setFormData({
                                    storeName: profile.storeName || "",
                                    storeDescription: profile.storeDescription || "",
                                    phone: profile.phone || "",
                                    email: profile.email || "",
                                    pickupAddress: profile.pickupAddress || "",
                                    district: profile.district || "",
                                    bankName: profile.bankName || "",
                                    bankAccountName: profile.bankAccountName || "",
                                    bankAccountNumber: profile.bankAccountNumber || "",
                                    ifscCode: profile.ifscCode || ""
                                });
                                showNotification('success', 'Changes cancelled');
                            }}
                            className="px-10 py-5 rounded-2xl font-black text-lg text-ocean-deep border-2 border-ocean-deep/10 hover:bg-gray-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="bg-ocean-deep text-white px-10 py-5 rounded-2xl font-black text-lg shadow-xl shadow-ocean-deep/20 flex items-center gap-3 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-6 h-6" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </section>
            </div>
        </main>
    );
}
