"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    Store,
    Mail,
    Phone,
    MapPin,
    CreditCard,
    Package,
    ArrowLeft,
    Save,
    Loader2,
    CheckCircle,
    AlertTriangle,
    ShieldCheck,
    ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import Image from "next/image";

export default function RetailerProfilePage() {
    const params = useParams();
    const router = useRouter();
    const [retailer, setRetailer] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState<any>({});
    const [activeTab, setActiveTab] = useState("details");

    useEffect(() => {
        fetchRetailer();
    }, [params.id]);

    const fetchRetailer = async () => {
        try {
            const res = await fetch(`/api/admin/retailers/${params.id}`);
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setRetailer(data);
            setFormData(data);
        } catch (error: any) {
            toast.error(error.message || "Failed to load retailer");
            router.push("/admin/users");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/retailers/${params.id}`, {
                method: "PATCH",
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setRetailer(data);
            toast.success("Merchant profile updated successfully!");
        } catch (error: any) {
            toast.error(error.message || "Update failed");
        } finally {
            setSaving(false);
        }
    };

    const toggleActivation = async () => {
        const newStatus = !formData.registrationFeePaid;
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/retailers/${params.id}`, {
                method: "PATCH",
                body: JSON.stringify({ registrationFeePaid: newStatus }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setRetailer(data);
            setFormData({ ...formData, registrationFeePaid: newStatus });
            toast.success(newStatus ? "Merchant activated!" : "Merchant deactivated!");
        } catch (error: any) {
            toast.error(error.message || "Action failed");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-ocean-deep animate-spin" />
            </div>
        );
    }

    if (!retailer) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b sticky top-0 z-30 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            <ArrowLeft className="w-6 h-6 text-gray-600" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900">
                                {retailer.storeName}
                                <span className="ml-3 text-sm font-mono text-ocean-teal bg-ocean-teal/10 px-3 py-1 rounded-full">
                                    #{retailer.numericId}
                                </span>
                            </h1>
                            <p className="text-gray-500 font-medium">{retailer.user?.email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleActivation}
                            disabled={saving}
                            className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${formData.registrationFeePaid
                                ? "bg-red-50 text-red-600 hover:bg-red-100 border-2 border-red-200"
                                : "bg-green-500 text-white hover:bg-green-600 shadow-lg shadow-green-200"
                                }`}
                        >
                            {formData.registrationFeePaid ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                            {formData.registrationFeePaid ? "Deactivate Merchant" : "Activate Merchant"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar / Tabs */}
                    <div className="lg:w-64 flex flex-col gap-2">
                        {[
                            { id: "details", label: "Store Details", icon: Store },
                            { id: "banking", label: "Financial info", icon: CreditCard },
                            { id: "products", label: "Products", icon: Package },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === tab.id
                                    ? "bg-ocean-deep text-white shadow-xl shadow-ocean-deep/20"
                                    : "bg-white text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                <tab.icon className="w-5 h-5" />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content Area */}
                    <div className="flex-1">
                        <AnimatePresence mode="wait">
                            {activeTab === "details" && (
                                <motion.div
                                    key="details"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="bg-white rounded-3xl shadow-xl p-8 border-2 border-white"
                                >
                                    <form onSubmit={handleUpdate} className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-black text-gray-600 uppercase tracking-wider">Store Name</label>
                                                <input
                                                    type="text"
                                                    value={formData.storeName || ""}
                                                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                                                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-black text-gray-600 uppercase tracking-wider">Contact Email</label>
                                                <input
                                                    type="email"
                                                    value={formData.email || ""}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-black text-gray-600 uppercase tracking-wider">Phone Number</label>
                                                <input
                                                    type="text"
                                                    value={formData.phone || ""}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-black text-gray-600 uppercase tracking-wider">District</label>
                                                <input
                                                    type="text"
                                                    value={formData.district || ""}
                                                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-black text-gray-600 uppercase tracking-wider">Store Description</label>
                                            <textarea
                                                value={formData.storeDescription || ""}
                                                onChange={(e) => setFormData({ ...formData, storeDescription: e.target.value })}
                                                rows={4}
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-black text-gray-600 uppercase tracking-wider">Pickup Address</label>
                                            <textarea
                                                value={formData.pickupAddress || ""}
                                                onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                                                rows={2}
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                            />
                                        </div>

                                        <div className="flex justify-end pt-4">
                                            <button
                                                type="submit"
                                                disabled={saving}
                                                className="bg-ocean-deep text-white px-10 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-ocean-deep/90 shadow-xl shadow-ocean-deep/20 transition-all disabled:opacity-50"
                                            >
                                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                                Save Changes
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}

                            {activeTab === "banking" && (
                                <motion.div
                                    key="banking"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="bg-white rounded-3xl shadow-xl p-8 border-2 border-white"
                                >
                                    <div className="flex items-center gap-3 mb-8">
                                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                            <CreditCard className="w-6 h-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-gray-900">Settlement Info</h3>
                                            <p className="text-gray-500">Bank details for merchant payouts</p>
                                        </div>
                                    </div>

                                    <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-black text-gray-600 uppercase tracking-wider">Bank Name</label>
                                            <input
                                                type="text"
                                                value={formData.bankName || ""}
                                                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-black text-gray-600 uppercase tracking-wider">Account Holder</label>
                                            <input
                                                type="text"
                                                value={formData.bankAccountName || ""}
                                                onChange={(e) => setFormData({ ...formData, bankAccountName: e.target.value })}
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-black text-gray-600 uppercase tracking-wider">Account Number</label>
                                            <input
                                                type="text"
                                                value={formData.bankAccountNumber || ""}
                                                onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-black text-gray-600 uppercase tracking-wider">IFSC Code</label>
                                            <input
                                                type="text"
                                                value={formData.ifscCode || ""}
                                                onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
                                                className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 focus:outline-none focus:border-ocean-deep transition-all font-bold"
                                            />
                                        </div>

                                        <div className="md:col-span-2 flex justify-end pt-4">
                                            <button
                                                type="submit"
                                                disabled={saving}
                                                className="bg-ocean-deep text-white px-10 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-ocean-deep/90 shadow-xl shadow-ocean-deep/20 transition-all disabled:opacity-50"
                                            >
                                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                                Update Settlement Info
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}

                            {activeTab === "products" && (
                                <motion.div
                                    key="products"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="bg-white rounded-3xl shadow-xl overflow-hidden border-2 border-white"
                                >
                                    <div className="p-8 border-b-2 border-gray-50 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                                <Package className="w-6 h-6 text-orange-600" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-gray-900">Listed Products</h3>
                                                <p className="text-gray-500">{retailer.products.length} items total</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Product</th>
                                                    <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Price</th>
                                                    <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Stock</th>
                                                    <th className="px-8 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {retailer.products.map((product: any) => (
                                                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                                        <td className="px-8 py-4">
                                                            <div className="flex items-center gap-4">
                                                                <div className="relative w-12 h-12 rounded-lg overflow-hidden border-2 border-gray-100 bg-gray-50">
                                                                    <Image
                                                                        src={product.image || "/placeholder.png"}
                                                                        alt={product.name}
                                                                        fill
                                                                        className="object-cover"
                                                                    />
                                                                </div>
                                                                <div className="font-bold text-gray-900">{product.name}</div>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-4 font-mono font-black text-ocean-deep">
                                                            ₹{product.price}
                                                        </td>
                                                        <td className="px-8 py-4">
                                                            <span className={`font-bold ${product.stock < 10 ? "text-red-500" : "text-gray-600"}`}>
                                                                {product.stock} {product.unit}
                                                            </span>
                                                        </td>
                                                        <td className="px-8 py-4">
                                                            <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-black uppercase">
                                                                Active
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {retailer.products.length === 0 && (
                                                    <tr>
                                                        <td colSpan={4} className="px-8 py-12 text-center text-gray-500 font-bold">
                                                            No products listed yet
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
