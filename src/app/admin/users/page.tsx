"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
    Users,
    Trash2,
    Shield,
    Search,
    Loader2,
    ShoppingBag,
    Store,
    Download,
    Filter,
    CheckCircle2
} from "lucide-react";
import toast from "react-hot-toast";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import ExcelJS from "exceljs";

export default function AdminUsersPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterRole, setFilterRole] = useState("ALL");
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [modalConfig, setModalConfig] = useState<any>(null);
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") router.push("/login");
        if (session?.user?.role !== "ADMIN") router.push("/");
    }, [session, status, router]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await fetch("/api/admin/users");
            const data = await res.json();
            if (data.users) {
                setUsers(data.users);
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (userId: string, action: string) => {
        setActionLoading(userId);
        setShowModal(false);

        try {
            const res = await fetch("/api/admin/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, action }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Action failed");
            }

            await fetchUsers();
            toast.success(data.message);
        } catch (error: any) {
            toast.error(error.message || "Action failed");
        } finally {
            setActionLoading(null);
            setModalConfig(null);
        }
    };

    const openModal = (user: any, action: string) => {
        const configs: any = {
            delete: {
                title: "Delete User?",
                message: `Are you sure you want to delete ${user.name || user.email}? This action cannot be undone.`,
                type: "danger",
                confirmText: "Delete",
            },
            "make-admin": {
                title: "Make Admin?",
                message: `Are you sure you want to promote ${user.name || user.email} to admin?`,
                type: "success",
                confirmText: "Promote",
            },
        };

        setModalConfig({ ...configs[action], user, action });
        setShowModal(true);
    };

    const handleExport = async () => {
        setExporting(true);
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Users");

            worksheet.columns = [
                { header: "Name", key: "name", width: 20 },
                { header: "Email", key: "email", width: 30 },
                { header: "Role", key: "role", width: 15 },
                { header: "Store Name", key: "store", width: 25 },
                { header: "Orders", key: "orders", width: 10 },
                { header: "Join Date", key: "date", width: 20 },
            ];

            filteredUsers.forEach(user => {
                worksheet.addRow({
                    name: user.name || "N/A",
                    email: user.email,
                    role: user.role,
                    store: user.retailer?.storeName || "-",
                    orders: user._count.orders,
                    date: new Date(user.createdAt).toLocaleDateString(),
                });
            });

            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
            const url = window.URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `PM-Bazaar-Users-${new Date().toISOString().split('T')[0]}.xlsx`;
            anchor.click();
            window.URL.revokeObjectURL(url);
            toast.success("Excel exported successfully!");
        } catch (error) {
            console.error("Export error:", error);
            toast.error("Failed to export Excel");
        } finally {
            setExporting(false);
        }
    };

    const filteredUsers = users.filter(
        (u) => {
            const matchesSearch = u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                u.role.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesRole = filterRole === "ALL" || u.role === filterRole;

            return matchesSearch && matchesRole;
        }
    );

    if (loading || status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-ocean-teal animate-spin" />
            </div>
        );
    }

    return (
        <main className="min-h-screen pt-32 pb-20 px-6 bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center">
                                <Users className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-gray-900">User Management</h1>
                                <p className="text-gray-500">Manage all users on the platform</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-3xl font-black text-gray-900">{users.length}</div>
                            <div className="text-sm text-gray-500">Total Users</div>
                        </div>
                    </div>

                    {/* Filters & Actions */}
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by name, email..."
                                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-ocean-teal outline-none transition-all font-medium"
                            />
                        </div>
                        <div className="flex bg-gray-100 p-1 rounded-xl">
                            {["ALL", "CUSTOMER", "RETAILER", "ADMIN"].map((role) => (
                                <button
                                    key={role}
                                    onClick={() => setFilterRole(role)}
                                    className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${filterRole === role
                                        ? "bg-white text-ocean-deep shadow-sm"
                                        : "text-gray-500 hover:text-ocean-deep"
                                        }`}
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={handleExport}
                            disabled={exporting}
                            className="bg-green-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-green-600 transition-all disabled:opacity-50"
                        >
                            {exporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                            Export Data
                        </button>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                    {filteredUsers.length === 0 ? (
                        <div className="text-center py-20">
                            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-700 mb-2">No users found</h3>
                            <p className="text-gray-500">Try a different search query</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b-2 border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            ID #
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            User
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Role
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Store
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Orders
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    <AnimatePresence mode="popLayout">
                                        {filteredUsers.map((user) => (
                                            <motion.tr
                                                key={user.id}
                                                layout
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
                                                className="hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="font-mono text-sm font-black text-ocean-deep bg-ocean-teal/10 px-3 py-1 rounded-full inline-block">
                                                        #{user.numericId || "N/A"}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="font-bold text-gray-900">{user.name || "No name"}</div>
                                                        <div className="text-sm text-gray-500">{user.email}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-sm font-bold ${user.role === "ADMIN"
                                                            ? "bg-purple-100 text-purple-600"
                                                            : user.role === "RETAILER"
                                                                ? "bg-blue-100 text-blue-600"
                                                                : "bg-gray-100 text-gray-600"
                                                            }`}
                                                    >
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {user.retailer ? (
                                                        <div className="flex flex-col gap-1">
                                                            <Link
                                                                href={`/admin/retailers/${user.retailer.id}`}
                                                                className="flex items-center gap-2 group"
                                                            >
                                                                <Store className="w-4 h-4 text-ocean-teal group-hover:scale-110 transition-transform" />
                                                                <span className="font-bold text-gray-900 group-hover:text-ocean-deep transition-colors">
                                                                    {user.retailer.storeName}
                                                                </span>
                                                            </Link>
                                                            <div className="flex gap-2">
                                                                {user.retailer.registrationFeePaid && (
                                                                    <span className="text-[10px] bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                                                                        Verified
                                                                    </span>
                                                                )}
                                                                <span className="text-[10px] bg-ocean-teal/10 text-ocean-teal px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                                                                    ID #{user.retailer.numericId || "N/A"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <ShoppingBag className="w-4 h-4 text-gray-400" />
                                                        <span className="font-medium text-gray-900">{user._count.orders}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        {user.role !== "ADMIN" && user.id !== session?.user?.id && (
                                                            <button
                                                                onClick={() => openModal(user, "make-admin")}
                                                                disabled={actionLoading === user.id}
                                                                className="p-2 hover:bg-purple-50 text-purple-600 rounded-lg transition-all disabled:opacity-50"
                                                                title="Make Admin"
                                                            >
                                                                <Shield className="w-5 h-5" />
                                                            </button>
                                                        )}
                                                        {user.id !== session?.user?.id && (
                                                            <button
                                                                onClick={() => openModal(user, "delete")}
                                                                disabled={actionLoading === user.id}
                                                                className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-all disabled:opacity-50"
                                                                title="Delete User"
                                                            >
                                                                {actionLoading === user.id ? (
                                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                                ) : (
                                                                    <Trash2 className="w-5 h-5" />
                                                                )}
                                                            </button>
                                                        )}
                                                        {user.id === session?.user?.id && (
                                                            <span className="text-sm text-gray-400 italic">You</span>
                                                        )}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Modal */}
            {modalConfig && (
                <ConfirmModal
                    isOpen={showModal}
                    onClose={() => {
                        setShowModal(false);
                        setModalConfig(null);
                    }}
                    onConfirm={() => handleAction(modalConfig.user.id, modalConfig.action)}
                    title={modalConfig.title}
                    message={modalConfig.message}
                    confirmText={modalConfig.confirmText}
                    type={modalConfig.type}
                />
            )}
        </main>
    );
}
