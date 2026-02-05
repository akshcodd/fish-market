"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Users, Store, ShoppingBag, DollarSign, CheckCircle, XCircle, Loader2, ShieldCheck, AlertCircle, Package, Settings, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export default function SimpleAdminPanel() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    // Modal states
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedRetailer, setSelectedRetailer] = useState<any>(null);
    const [rejectReason, setRejectReason] = useState("");
    const [settings, setSettings] = useState<any>(null);
    const [settingsLoading, setSettingsLoading] = useState(true);
    const [savingSettings, setSavingSettings] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") router.push("/login");
        if (session) {
            if (session.user.role !== "ADMIN") {
                router.push("/");
            } else {
                fetchStats();
                fetchSettings();
            }
        }
    }, [session, status, router]);

    const fetchStats = async () => {
        try {
            const res = await fetch("/api/admin/stats");
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load statistics");
        } finally {
            setLoading(false);
        }
    };

    const fetchSettings = async () => {
        try {
            const res = await fetch("/api/admin/settings");
            if (res.ok) {
                const data = await res.json();
                setSettings(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setSettingsLoading(false);
        }
    };

    const handleUpdateSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingSettings(true);
        try {
            const res = await fetch("/api/admin/settings", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    registrationFee: parseFloat(settings.registrationFee)
                })
            });
            if (res.ok) {
                toast.success("Settings updated successfully!");
                const data = await res.json();
                setSettings(data);
            } else {
                throw new Error("Failed to update settings");
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to update settings");
        } finally {
            setSavingSettings(false);
        }
    };

    const handleApprove = async () => {
        if (!selectedRetailer) return;

        setActionLoading(selectedRetailer.id);
        setShowApproveModal(false);

        try {
            const res = await fetch("/api/admin/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    retailerId: selectedRetailer.id,
                    status: "approve"
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to approve");
            }

            await fetchStats();
            toast.success(`✅ ${selectedRetailer.storeName} approved successfully!`);
        } catch (error: any) {
            toast.error(error.message || "Failed to approve retailer");
        } finally {
            setActionLoading(null);
            setSelectedRetailer(null);
        }
    };

    const handleReject = async () => {
        if (!selectedRetailer || !rejectReason.trim()) {
            toast.error("Please provide a reason for rejection");
            return;
        }

        setActionLoading(selectedRetailer.id);
        setShowRejectModal(false);

        try {
            const res = await fetch("/api/admin/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    retailerId: selectedRetailer.id,
                    status: "reject",
                    reason: rejectReason
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to reject");
            }

            await fetchStats();
            toast.success(`${selectedRetailer.storeName} has been rejected`);
        } catch (error: any) {
            toast.error(error.message || "Failed to reject retailer");
        } finally {
            setActionLoading(null);
            setSelectedRetailer(null);
            setRejectReason("");
        }
    };

    const openApproveModal = (retailer: any) => {
        setSelectedRetailer(retailer);
        setShowApproveModal(true);
    };

    const openRejectModal = (retailer: any) => {
        setSelectedRetailer(retailer);
        setShowRejectModal(true);
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-16 h-16 animate-spin text-indigo-600 mx-auto mb-4" />
                    <p className="text-lg font-semibold text-gray-700">Loading Admin Panel...</p>
                </div>
            </div>
        );
    }

    if (!stats) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center">
                            <ShieldCheck className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-900">Admin Control Panel</h1>
                            <p className="text-gray-500 text-lg">Simple & Easy to Use</p>
                        </div>
                    </div>
                    <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 flex items-center gap-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="font-bold text-green-700">System is running smoothly</span>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    {[
                        { label: "Total Users", value: stats.totalUsers, icon: Users, color: "bg-blue-500", bgLight: "bg-blue-50" },
                        { label: "Sellers", value: stats.totalRetailers, icon: Store, color: "bg-purple-500", bgLight: "bg-purple-50" },
                        { label: "Orders", value: stats.totalOrders, icon: ShoppingBag, color: "bg-orange-500", bgLight: "bg-orange-50" },
                        { label: "Total Sales", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "bg-green-500", bgLight: "bg-green-50" },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={`${stat.bgLight} rounded-2xl p-6 border-2 border-white shadow-lg`}
                        >
                            <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                            <p className="text-sm font-bold text-gray-600 uppercase tracking-wider mb-1">{stat.label}</p>
                            <h3 className="text-3xl font-black text-gray-900">{stat.value}</h3>
                        </motion.div>
                    ))}
                </div>

                {/* Pending Approvals */}
                <div className="bg-white rounded-3xl shadow-xl p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                            <AlertCircle className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900">New Seller Requests</h2>
                            <p className="text-gray-500">Review and approve new sellers</p>
                        </div>
                    </div>

                    {stats.pendingRetailers.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-700 mb-2">All Caught Up!</h3>
                            <p className="text-gray-500">No pending seller approvals at the moment.</p>
                        </div>
                    ) : (
                        <motion.div layout className="space-y-4">
                            {stats.pendingRetailers.map((retailer: any) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                                    key={retailer.id}
                                    className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-6 border-2 border-yellow-200"
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                                <Store className="w-7 h-7 text-orange-600" />
                                            </div>
                                            <div>
                                                <Link
                                                    href={`/admin/retailers/${retailer.id}`}
                                                    className="group"
                                                >
                                                    <h4 className="text-xl font-black text-gray-900 group-hover:text-ocean-deep transition-colors">
                                                        {retailer.storeName}
                                                    </h4>
                                                </Link>
                                                <p className="text-gray-600 font-medium">{retailer.user.email}</p>
                                                <Link href={`/admin/retailers/${retailer.id}`}>
                                                    <p className="text-xs font-black text-ocean-teal bg-white px-3 py-1 rounded-full mt-2 inline-block border border-ocean-teal/20 shadow-sm hover:bg-ocean-teal hover:text-white transition-all">
                                                        Merchant #{retailer.numericId || "N/A"}
                                                    </p>
                                                </Link>
                                                <p className="text-sm text-gray-500 mt-2">Wants to sell on your platform</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => openApproveModal(retailer)}
                                                disabled={actionLoading === retailer.id}
                                                className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2 disabled:opacity-50"
                                            >
                                                {actionLoading === retailer.id ? (
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                ) : (
                                                    <CheckCircle className="w-5 h-5" />
                                                )}
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => openRejectModal(retailer)}
                                                disabled={actionLoading === retailer.id}
                                                className="bg-red-100 hover:bg-red-200 text-red-600 px-6 py-4 rounded-xl font-bold text-lg transition-all flex items-center gap-2 disabled:opacity-50"
                                            >
                                                <XCircle className="w-5 h-5" />
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>

                {/* System Settings Section */}
                <div className="bg-white rounded-3xl shadow-xl p-8 mt-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                            <Settings className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900">System Settings</h2>
                            <p className="text-gray-500">Configure global platform behavior</p>
                        </div>
                    </div>

                    {settingsLoading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                        </div>
                    ) : (
                        <form onSubmit={handleUpdateSettings}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                                <div className="space-y-3">
                                    <label className="text-sm font-black text-gray-600 uppercase tracking-widest flex items-center gap-2">
                                        <DollarSign className="w-4 h-4" />
                                        Retailer Registration Fee (₹)
                                    </label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <span className="text-gray-400 font-bold group-focus-within:text-indigo-600 transition-colors">₹</span>
                                        </div>
                                        <input
                                            type="number"
                                            value={settings?.registrationFee ?? 0}
                                            onChange={(e) => setSettings({ ...settings, registrationFee: e.target.value })}
                                            className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl pl-8 pr-4 py-4 focus:outline-none focus:border-indigo-600 focus:bg-white transition-all font-black text-lg"
                                            placeholder="0.00"
                                            step="0.01"
                                            min="0"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400 font-medium">This fee will be displayed to new retailers during the registration process.</p>
                                </div>
                                <div>
                                    <button
                                        type="submit"
                                        disabled={savingSettings}
                                        className="w-full bg-indigo-600 text-white rounded-2xl py-4 font-black flex items-center justify-center gap-2 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all disabled:opacity-50"
                                    >
                                        {savingSettings ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                                        Update Configuration
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                </div>

                {/* Quick Links */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                    <Link href="/admin/products" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all group">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-600 transition-all">
                                <Package className="w-6 h-6 text-purple-600 group-hover:text-white transition-all" />
                            </div>
                            <div>
                                <h3 className="font-black text-gray-900 text-lg">Manage Products</h3>
                                <p className="text-sm text-gray-500">View and moderate all products</p>
                            </div>
                        </div>
                    </Link>

                    <Link href="/admin/users" className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all group">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-600 transition-all">
                                <Users className="w-6 h-6 text-blue-600 group-hover:text-white transition-all" />
                            </div>
                            <div>
                                <h3 className="font-black text-gray-900 text-lg">Manage Users</h3>
                                <p className="text-sm text-gray-500">View and manage all users</p>
                            </div>
                        </div>
                    </Link>
                </div>

                {/* Help Section */}
                <div className="mt-8 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-6">
                    <h3 className="font-bold text-indigo-900 text-lg mb-2">💡 Quick Guide</h3>
                    <ul className="text-indigo-700 space-y-1">
                        <li>• <strong>Approve:</strong> Click the green button to allow sellers to list products</li>
                        <li>• <strong>Reject:</strong> Click the red button if the seller seems suspicious</li>
                        <li>• <strong>Stats:</strong> The numbers at the top show your platform's performance</li>
                    </ul>
                </div>
            </div>

            {/* Modals */}
            <ConfirmModal
                isOpen={showApproveModal}
                onClose={() => setShowApproveModal(false)}
                onConfirm={handleApprove}
                title="Approve Retailer?"
                message={`Are you sure you want to approve "${selectedRetailer?.storeName}"? They will be able to sell products on the platform.`}
                confirmText="Approve"
                type="success"
            />

            <ConfirmModal
                isOpen={showRejectModal}
                onClose={() => {
                    setShowRejectModal(false);
                    setRejectReason("");
                }}
                onConfirm={handleReject}
                title="Reject Retailer?"
                message={`Please provide a reason for rejecting "${selectedRetailer?.storeName}"`}
                confirmText="Reject"
                cancelText="Cancel"
                type="danger"
                showInput={true}
                inputPlaceholder="Reason for rejection..."
                onInputChange={setRejectReason}
            />
        </div>
    );
}
