"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Eye,
    Edit3,
    Trash2,
    Package,
    Layers,
    ArrowRight,
    Loader2,
    X,
    Upload,
    IndianRupee,
    Hash,
    Camera,
    Check
} from "lucide-react";
import toast from "react-hot-toast";
import { uploadImage } from "@/lib/cloudinary";

export default function RetailerProducts() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");

    const [formData, setFormData] = useState({
        id: "",
        name: "",
        description: "",
        price: "",
        categoryId: "",
        stock: "",
        image: ""
    });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    const fetchProducts = async () => {
        try {
            const res = await fetch("/api/retailer/products");
            const data = await res.json();
            if (Array.isArray(data)) {
                setProducts(data);
            }
        } catch (error) {
            console.error("Failed to fetch products:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await fetch("/api/categories");
            const data = await res.json();
            if (Array.isArray(data)) {
                setCategories(data);
            }
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        }
    };

    useEffect(() => {
        if (session) {
            fetchProducts();
            fetchCategories();
        }
    }, [session]);

    const filteredProducts = products.filter(p => {
        const query = searchQuery.toLowerCase();
        return (
            p.name.toLowerCase().includes(query) ||
            (p.category?.name && p.category.name.toLowerCase().includes(query)) ||
            p.id.toLowerCase().includes(query) ||
            (p.description && p.description.toLowerCase().includes(query))
        );
    });

    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;
        setSubmitting(true);
        try {
            const res = await fetch("/api/categories", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: newCategoryName })
            });
            if (res.ok) {
                toast.success("Category added!");
                setNewCategoryName("");
                fetchCategories();
            } else {
                const err = await res.json();
                toast.error(err.error || "Failed to add category");
            }
        } catch (error) {
            toast.error("An error occurred");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCategory = async (id: string) => {
        if (!confirm("Are you sure? This will fail if there are products in this category.")) return;
        try {
            const res = await fetch(`/api/categories/${id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                toast.success("Category removed");
                fetchCategories();
                fetchProducts();
            } else {
                const err = await res.json();
                toast.error(err.error || "Failed to remove category");
            }
        } catch (error) {
            toast.error("An error occurred");
        }
    };

    const handleAddProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const url = isEditing ? `/api/retailer/products/${formData.id}` : "/api/retailer/products";
            const method = isEditing ? "PATCH" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success(isEditing ? "Product updated!" : "Product added successfully!");
                setIsModalOpen(false);
                setFormData({ id: "", name: "", description: "", price: "", categoryId: "", stock: "", image: "" });
                setIsEditing(false);
                fetchProducts();
            } else {
                const error = await res.json();
                toast.error(error.error || `Failed to ${isEditing ? 'update' : 'add'} product`);
            }
        } catch (error) {
            console.error("Product action error:", error);
            toast.error("An unexpected error occurred");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteProduct = async (id: string) => {
        if (!confirm("Are you sure you want to delete this product?")) return;
        try {
            const res = await fetch(`/api/retailer/products/${id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                toast.success("Product deleted");
                fetchProducts();
            } else {
                const err = await res.json();
                toast.error(err.error || "Failed to delete product");
            }
        } catch (error) {
            toast.error("An error occurred");
        }
    };

    const handleEditClick = (product: any) => {
        setFormData({
            id: product.id,
            name: product.name,
            description: product.description || "",
            price: product.price.toString(),
            categoryId: product.categoryId,
            stock: product.stock.toString(),
            image: product.image || ""
        });
        setIsEditing(true);
        setIsModalOpen(true);
    };
    return (
        <main className="p-10 bg-white/40 min-h-screen">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-black text-ocean-deep mb-2">
                        My <span className="text-ocean-teal italic">Products</span>
                    </h1>
                    <p className="text-foreground/50 font-medium">Manage your inventory and product listings.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-ocean-deep text-white px-8 py-4 rounded-2xl font-black text-lg shadow-lg shadow-ocean-deep/20 flex items-center gap-3 hover:scale-105 active:scale-95 transition-all"
                >
                    <Plus className="w-6 h-6" />
                    Add New Product
                </button>
            </header>

            {/* Controls */}
            <div className="glass-card p-4 rounded-3xl mb-10 flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[300px] relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/40 w-5 h-5" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by product name, category, or ID..."
                        className="w-full bg-white/50 border-none rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-ocean-teal/20 outline-none transition-all font-medium"
                    />
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => setIsCategoryModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-100 rounded-2xl font-bold hover:border-ocean-teal transition-all"
                    >
                        <Filter className="w-5 h-5" />
                        Manage Categories
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-100 rounded-2xl font-bold hover:border-ocean-teal transition-all">
                        <Layers className="w-5 h-5" />
                        Status
                    </button>
                </div>
            </div>

            {/* Table */}
            <section className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-100">
                                <th className="p-6 text-[10px] font-black uppercase text-foreground/40 tracking-[0.2em]">Product</th>
                                <th className="p-6 text-[10px] font-black uppercase text-foreground/40 tracking-[0.2em]">Category</th>
                                <th className="p-6 text-[10px] font-black uppercase text-foreground/40 tracking-[0.2em]">Stock Status</th>
                                <th className="p-6 text-[10px] font-black uppercase text-foreground/40 tracking-[0.2em]">Price</th>
                                <th className="p-6 text-[10px] font-black uppercase text-foreground/40 tracking-[0.2em]">Status</th>
                                <th className="p-6 text-[10px] font-black uppercase text-foreground/40 tracking-[0.2em]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="p-20 text-center">
                                        <Loader2 className="w-12 h-12 text-ocean-teal animate-spin mx-auto mb-4" />
                                        <p className="text-foreground/40 font-bold uppercase tracking-widest text-xs">Inventory check in progress...</p>
                                    </td>
                                </tr>
                            ) : filteredProducts.length > 0 ? (
                                filteredProducts.map((product, i) => (
                                    <motion.tr
                                        key={product.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="group hover:bg-ocean-teal/[0.02] transition-colors"
                                    >
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0">
                                                    <img src={product.image || "/product-salmon.png"} alt={product.name} className="w-full h-full object-cover" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-ocean-deep">{product.name}</h4>
                                                    <span className="text-[10px] text-foreground/40 font-mono tracking-wider">#PBR-{product.id.slice(0, 8)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6 font-bold text-sm text-foreground/60">{product.category?.name || "General"}</td>
                                        <td className="p-6">
                                            <div className="flex flex-col gap-1">
                                                <span className={`text-sm font-black ${product.stock <= 0 ? 'text-ocean-coral' : 'text-ocean-deep'}`}>
                                                    {product.stock} In Stock
                                                </span>
                                                <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${product.stock <= 0 ? 'bg-ocean-coral' : 'bg-ocean-teal'}`}
                                                        style={{ width: `${Math.min(100, (product.stock / 20) * 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6 font-black text-ocean-deep">₹{product.price.toLocaleString()}</td>
                                        <td className="p-6">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${product.stock > 0 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                                                }`}>
                                                {product.stock > 0 ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => router.push(`/product/${product.id}`)}
                                                    className="p-2 hover:bg-ocean-teal/10 text-ocean-teal rounded-lg transition-colors"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleEditClick(product)}
                                                    className="p-2 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                                                >
                                                    <Edit3 className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteProduct(product.id)}
                                                    className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="p-20 text-center">
                                        <Package className="w-12 h-12 text-foreground/10 mx-auto mb-4" />
                                        <p className="text-foreground/40 font-bold italic">No products found in your inventory.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <footer className="p-8 border-t border-gray-50 flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground/40">Showing {filteredProducts.length} of {products.length} products</p>
                    <div className="flex gap-2">
                        {[1].map((p, i) => (
                            <button key={i} className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${p === 1 ? "bg-ocean-deep text-white" : "hover:bg-gray-100 text-foreground/60 border border-gray-100"
                                }`}>
                                {p}
                            </button>
                        ))}
                    </div>
                </footer>
            </section>
            {/* Add Product Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-ocean-deep/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-3xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                                <div>
                                    <h2 className="text-2xl font-black text-ocean-deep">
                                        {isEditing ? 'Edit' : 'Add New'} <span className="text-ocean-teal italic">Product</span>
                                    </h2>
                                    <p className="text-sm text-foreground/40 font-medium">
                                        {isEditing ? 'Update your product listing details.' : 'List a new catch in the maritime market.'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-3 hover:bg-white rounded-2xl shadow-sm transition-all text-foreground/20 hover:text-ocean-coral"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleAddProduct} className="p-8 overflow-y-auto custom-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="flex flex-col gap-2 md:col-span-2">
                                        <label className="text-xs font-black text-ocean-deep uppercase tracking-[0.2em] opacity-40">Product Name</label>
                                        <div className="relative">
                                            <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-ocean-teal/40 w-5 h-5" />
                                            <input
                                                required
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                placeholder="e.g. Wild Alaskan Salmon"
                                                className="w-full bg-gray-50 border-2 border-transparent focus:border-ocean-teal/20 rounded-2xl py-4 pl-12 pr-4 outline-none transition-all font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-xs font-black text-ocean-deep uppercase tracking-[0.2em] opacity-40">Category</label>
                                        <div className="relative">
                                            <Layers className="absolute left-4 top-1/2 -translate-y-1/2 text-ocean-teal/40 w-5 h-5" />
                                            <select
                                                required
                                                value={formData.categoryId}
                                                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                                className="w-full bg-gray-50 border-2 border-transparent focus:border-ocean-teal/20 rounded-2xl py-4 pl-12 pr-4 outline-none transition-all font-bold appearance-none"
                                            >
                                                <option value="">Select Category</option>
                                                {categories.map((cat) => (
                                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-xs font-black text-ocean-deep uppercase tracking-[0.2em] opacity-40">Price (INR)</label>
                                        <div className="relative">
                                            <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-ocean-teal/40 w-5 h-5" />
                                            <input
                                                required
                                                type="number"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                placeholder="0.00"
                                                className="w-full bg-gray-50 border-2 border-transparent focus:border-ocean-teal/20 rounded-2xl py-4 pl-12 pr-4 outline-none transition-all font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-xs font-black text-ocean-deep uppercase tracking-[0.2em] opacity-40">Stock Quantity</label>
                                        <div className="relative">
                                            <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-ocean-teal/40 w-5 h-5" />
                                            <input
                                                required
                                                type="number"
                                                value={formData.stock}
                                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                                placeholder="0"
                                                className="w-full bg-gray-50 border-2 border-transparent focus:border-ocean-teal/20 rounded-2xl py-4 pl-12 pr-4 outline-none transition-all font-bold"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <label className="text-xs font-black text-ocean-deep uppercase tracking-[0.2em] opacity-40">Product Image</label>
                                        <div className="flex items-center gap-4">
                                            <div className="w-20 h-20 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                                                {formData.image ? (
                                                    <img src={formData.image} alt="preview" className="w-full h-full object-cover" />
                                                ) : (
                                                    <Camera className="w-8 h-8 text-gray-300" />
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <input
                                                    type="file"
                                                    id="product-image-upload"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={async (e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            setSubmitting(true);
                                                            try {
                                                                const url = await uploadImage(file);
                                                                setFormData({ ...formData, image: url });
                                                                toast.success("Image uploaded!");
                                                            } catch (err: any) {
                                                                toast.error(err.message || "Upload failed");
                                                            } finally {
                                                                setSubmitting(false);
                                                            }
                                                        }
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => document.getElementById('product-image-upload')?.click()}
                                                    className="w-full py-3 bg-white border-2 border-ocean-teal/20 text-ocean-teal rounded-xl font-bold hover:bg-ocean-teal/5 transition-all flex items-center justify-center gap-2"
                                                >
                                                    <Upload className="w-4 h-4" />
                                                    {formData.image ? "Change Image" : "Upload Image"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2 md:col-span-2">
                                        <label className="text-xs font-black text-ocean-deep uppercase tracking-[0.2em] opacity-40">Description</label>
                                        <textarea
                                            rows={4}
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Freshly caught, premium quality..."
                                            className="w-full bg-gray-50 border-2 border-transparent focus:border-ocean-teal/20 rounded-2xl py-4 px-6 outline-none transition-all font-bold resize-none"
                                        />
                                    </div>
                                </div>

                                <div className="mt-10 flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="flex-1 py-4 rounded-2xl font-black text-ocean-deep bg-gray-100 hover:bg-gray-200 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex-[2] py-4 rounded-2xl font-black text-white bg-ocean-teal shadow-xl shadow-ocean-teal/20 hover:bg-ocean-deep hover:-translate-y-1 active:scale-95 transition-all disabled:opacity-50 disabled:translate-y-0"
                                    >
                                        {submitting ? "Processing..." : isEditing ? "Update Product" : "Add Product"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            {/* Category Management Modal */}
            <AnimatePresence>
                {isCategoryModalOpen && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsCategoryModalOpen(false)}
                            className="absolute inset-0 bg-ocean-deep/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="relative w-full max-w-md bg-white rounded-[40px] shadow-3xl overflow-hidden flex flex-col p-8"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-black text-ocean-deep">Manage <span className="text-ocean-teal italic">Categories</span></h2>
                                <button onClick={() => setIsCategoryModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X className="w-5 h-5" /></button>
                            </div>

                            <form onSubmit={handleAddCategory} className="flex gap-2 mb-8">
                                <input
                                    type="text"
                                    value={newCategoryName}
                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                    placeholder="New category name"
                                    className="flex-1 bg-gray-50 border-none rounded-xl py-3 px-4 outline-none font-bold text-sm"
                                />
                                <button
                                    disabled={submitting}
                                    className="bg-ocean-teal text-white p-3 rounded-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                >
                                    <Plus className="w-5 h-5" />
                                </button>
                            </form>

                            <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto custom-scrollbar">
                                {categories.map((cat) => (
                                    <div key={cat.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                                                <Layers className="w-4 h-4 text-ocean-teal" />
                                            </div>
                                            <span className="font-bold text-ocean-deep">{cat.name}</span>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteCategory(cat.id)}
                                            className="p-2 text-red-400 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </main>
    );
}
