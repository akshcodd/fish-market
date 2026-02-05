"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Package,
    Trash2,
    Eye,
    Search,
    Loader2,
    AlertTriangle,
    CheckCircle,
    XCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import NextImage from "next/image";
import Link from "next/link";

export default function AdminProductsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);

    useEffect(() => {
        if (status === "unauthenticated") router.push("/login");
        if (session?.user?.role !== "ADMIN") router.push("/");
    }, [session, status, router]);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch("/api/admin/products");
            const data = await res.json();
            if (data.products) {
                setProducts(data.products);
            }
        } catch (error) {
            console.error("Failed to fetch products:", error);
            toast.error("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedProduct) return;

        setActionLoading(selectedProduct.id);
        setShowDeleteModal(false);

        try {
            const res = await fetch("/api/admin/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId: selectedProduct.id,
                    action: "delete",
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to delete");
            }

            await fetchProducts();
            toast.success(`${selectedProduct.name} deleted successfully`);
        } catch (error: any) {
            toast.error(error.message || "Failed to delete product");
        } finally {
            setActionLoading(null);
            setSelectedProduct(null);
        }
    };

    const filteredProducts = products.filter(
        (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.retailer?.storeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category?.name.toLowerCase().includes(searchQuery.toLowerCase())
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
                            <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center">
                                <Package className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-gray-900">Product Management</h1>
                                <p className="text-gray-500">Manage all products on the platform</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-3xl font-black text-gray-900">{products.length}</div>
                            <div className="text-sm text-gray-500">Total Products</div>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search products, retailers, categories..."
                            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-ocean-teal outline-none transition-all font-medium"
                        />
                    </div>
                </div>

                {/* Products Table */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                    {filteredProducts.length === 0 ? (
                        <div className="text-center py-20">
                            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-700 mb-2">No products found</h3>
                            <p className="text-gray-500">
                                {searchQuery ? "Try a different search query" : "No products in the system yet"}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b-2 border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Product
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Retailer
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Category
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Price
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Stock
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-black text-gray-600 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    <AnimatePresence mode="popLayout">
                                        {filteredProducts.map((product) => (
                                            <motion.tr
                                                key={product.id}
                                                layout
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
                                                className="hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                                            {product.image ? (
                                                                <NextImage
                                                                    src={product.image}
                                                                    alt={product.name}
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center">
                                                                    <Package className="w-6 h-6 text-gray-400" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-gray-900">{product.name}</div>
                                                            <div className="text-sm text-gray-500 truncate max-w-xs">
                                                                {product.description}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {product.retailer ? (
                                                        <Link
                                                            href={`/admin/retailers/${product.retailer.id}`}
                                                            className="group block"
                                                        >
                                                            <div className="font-bold text-gray-900 group-hover:text-ocean-deep transition-colors">
                                                                {product.retailer.storeName}
                                                            </div>
                                                            <div className="text-sm text-gray-500 group-hover:text-ocean-teal transition-colors">
                                                                {product.retailer.user?.email}
                                                            </div>
                                                        </Link>
                                                    ) : (
                                                        <div className="text-gray-400">Unknown Retailer</div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="px-3 py-1 bg-ocean-teal/10 text-ocean-teal rounded-full text-sm font-bold">
                                                        {product.category?.name}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="font-black text-gray-900">₹{product.price.toLocaleString()}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-sm font-bold ${product.stock === 0
                                                            ? "bg-red-100 text-red-600"
                                                            : product.stock < 10
                                                                ? "bg-yellow-100 text-yellow-600"
                                                                : "bg-green-100 text-green-600"
                                                            }`}
                                                    >
                                                        {product.stock}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => router.push(`/product/${product.id}`)}
                                                            className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-all"
                                                            title="View Product"
                                                        >
                                                            <Eye className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedProduct(product);
                                                                setShowDeleteModal(true);
                                                            }}
                                                            disabled={actionLoading === product.id}
                                                            className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-all disabled:opacity-50"
                                                            title="Delete Product"
                                                        >
                                                            {actionLoading === product.id ? (
                                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                            ) : (
                                                                <Trash2 className="w-5 h-5" />
                                                            )}
                                                        </button>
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

            {/* Delete Modal */}
            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setSelectedProduct(null);
                }}
                onConfirm={handleDelete}
                title="Delete Product?"
                message={`Are you sure you want to delete "${selectedProduct?.name}"? This action cannot be undone.`}
                confirmText="Delete"
                type="danger"
            />
        </main>
    );
}
