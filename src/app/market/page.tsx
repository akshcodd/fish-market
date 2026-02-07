"use client";

import { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import { Search, Filter, SlidersHorizontal, Anchor, Loader2, Plus, ChevronDown } from "lucide-react";
import NextImage from "next/image";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { Pagination } from "@/components/ui/Pagination";
import toast from "react-hot-toast";

function MarketContent() {
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [currentPage, setCurrentPage] = useState(1);
    const [pagination, setPagination] = useState<any>(null);
    const [showSortMenu, setShowSortMenu] = useState(false);
    const { addToCart } = useCart();
    const searchParams = useSearchParams();

    // Initialize search query from URL
    useEffect(() => {
        const query = searchParams.get("search");
        if (query) {
            setSearchQuery(query);
        }
    }, [searchParams]);

    // Fetch categories on mount
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch("/api/categories");
                const data = await res.json();

                if (Array.isArray(data)) {
                    setCategories(data);
                } else {
                    console.error("Categories API returned unexpected data:", data);
                    setCategories([]);
                }
            } catch (error) {
                console.error("Failed to fetch categories:", error);
                setCategories([]);
            }
        };
        fetchCategories();
    }, []);

    // Fetch products when filters change
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page: currentPage.toString(),
                    limit: "12",
                    ...(selectedCategory !== "all" && { category: selectedCategory }),
                    ...(searchQuery && { search: searchQuery }),
                    sort: sortBy,
                });

                const res = await fetch(`/api/products?${params}`);
                const data = await res.json();

                if (data.products) {
                    setProducts(data.products);
                    setPagination(data.pagination);
                } else {
                    toast.error("Failed to load products");
                }
            } catch (error) {
                console.error("Failed to fetch products:", error);
                toast.error("Failed to load products");
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [currentPage, selectedCategory, sortBy, searchQuery]);

    const handleCategoryChange = (categoryId: string) => {
        setSelectedCategory(categoryId);
        setCurrentPage(1); // Reset to first page
    };

    const handleSortChange = (sort: string) => {
        setSortBy(sort);
        setCurrentPage(1); // Reset to first page
        setShowSortMenu(false);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentPage(1); // Reset to first page
    };

    const handleAddToCart = (product: any) => {
        addToCart(product);
        toast.success(`${product.name} added to cart!`);
    };

    const sortOptions = [
        { value: "newest", label: "Newest First" },
        { value: "price-asc", label: "Price: Low to High" },
        { value: "price-desc", label: "Price: High to Low" },
        { value: "name", label: "Name: A to Z" },
    ];

    return (
        <main className="min-h-screen pt-32 pb-20 px-4 md:px-6">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <header className="mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-12"
                    >
                        <div>
                            <div className="flex items-center gap-2 text-ocean-teal font-bold mb-2">
                                <Anchor className="w-5 h-5" />
                                <span>Premium Marketplace</span>
                            </div>
                            <h1 className="text-4xl md:text-6xl font-black text-ocean-deep">
                                The <span className="text-ocean-teal">Market</span>
                            </h1>
                            <p className="text-foreground/60 mt-4 max-w-xl">
                                Browse through our curated collection of fresh daily catches, premium fillets, and exotic shellfish from our verified fleet.
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Sort Dropdown */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowSortMenu(!showSortMenu)}
                                    className="flex items-center gap-2 px-6 py-3 bg-ocean-deep text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-ocean-deep/20 transition-all"
                                >
                                    <SlidersHorizontal className="w-5 h-5" />
                                    Sort
                                    <ChevronDown className={`w-4 h-4 transition-transform ${showSortMenu ? 'rotate-180' : ''}`} />
                                </button>

                                {showSortMenu && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border-2 border-gray-100 overflow-hidden z-10"
                                    >
                                        {sortOptions.map((option) => (
                                            <button
                                                key={option.value}
                                                onClick={() => handleSortChange(option.value)}
                                                className={`w-full px-6 py-3 text-left font-bold transition-all ${sortBy === option.value
                                                    ? 'bg-ocean-teal text-white'
                                                    : 'hover:bg-gray-50 text-gray-700'
                                                    }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </header>

                {/* Search & Categories Bar */}
                <div className="glassmorphism p-4 rounded-3xl mb-12 border border-white/40">
                    <form onSubmit={handleSearch} className="flex-1 min-w-[300px] relative mb-4">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/40 w-5 h-5" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search products, categories..."
                            className="w-full bg-white/50 border-none rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-ocean-teal/20 outline-none transition-all"
                        />
                    </form>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => handleCategoryChange("all")}
                            className={`px-5 py-2 rounded-xl text-sm font-bold transition-all shadow-sm ${selectedCategory === "all"
                                ? 'bg-ocean-teal text-white'
                                : 'bg-white hover:bg-ocean-teal hover:text-white'
                                }`}
                        >
                            All
                        </button>
                        {Array.isArray(categories) && categories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => handleCategoryChange(cat.id)}
                                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all shadow-sm ${selectedCategory === cat.id
                                    ? 'bg-ocean-teal text-white'
                                    : 'bg-white hover:bg-ocean-teal hover:text-white'
                                    }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Results Info */}
                {pagination && (
                    <div className="mb-6 text-sm text-foreground/60 font-medium">
                        Showing {products.length} of {pagination.totalCount} products
                        {searchQuery && ` for "${searchQuery}"`}
                    </div>
                )}

                {/* Product Grid */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-12 h-12 text-ocean-teal animate-spin mb-4" />
                        <p className="text-foreground/50 font-medium">Scanning the ocean for the best catches...</p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">🐟</div>
                        <h3 className="text-2xl font-black text-ocean-deep mb-2">No products found</h3>
                        <p className="text-foreground/60 mb-6">Try adjusting your filters or search query</p>
                        <button
                            onClick={() => {
                                setSearchQuery("");
                                setSelectedCategory("all");
                            }}
                            className="px-6 py-3 bg-ocean-teal text-white rounded-xl font-bold hover:shadow-lg transition-all"
                        >
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {products.map((product, idx) => (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="glass-card group cursor-pointer"
                                >
                                    <div className="relative h-64 rounded-2xl overflow-hidden mb-6">
                                        <NextImage
                                            src={product.image || "/product-salmon.png"}
                                            alt={product.name}
                                            fill
                                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                        {product.retailer?.averageRating && (
                                            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-ocean-deep">
                                                ★ {product.retailer.averageRating.toFixed(1)}
                                            </div>
                                        )}
                                        <div className="absolute bottom-4 left-4">
                                            <span className="bg-ocean-deep/80 backdrop-blur-md text-white px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                                                {product.category?.name || "Premium"}
                                            </span>
                                        </div>
                                        {product.stock < 10 && product.stock > 0 && (
                                            <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                                                Only {product.stock} left!
                                            </div>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-black text-ocean-deep mb-1">{product.name}</h3>
                                    <p className="text-sm text-foreground/50 mb-4">By {product.retailer?.storeName || "PM Bazaar"}</p>

                                    <div className="flex items-center justify-between">
                                        <span className="text-2xl font-black text-ocean-deep">
                                            ₹{product.price.toLocaleString()}
                                        </span>
                                        <button
                                            onClick={() => handleAddToCart(product)}
                                            className="bg-ocean-teal text-white p-3 rounded-xl hover:scale-110 active:scale-95 transition-all shadow-lg shadow-ocean-teal/20"
                                        >
                                            <Plus className="w-5 h-5" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination && pagination.totalPages > 1 && (
                            <Pagination
                                currentPage={currentPage}
                                totalPages={pagination.totalPages}
                                onPageChange={setCurrentPage}
                            />
                        )}
                    </>
                )}
            </div>
        </main>
    );
}

export default function MarketPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center">
                <Loader2 className="w-12 h-12 text-ocean-teal animate-spin mb-4" />
                <p className="text-foreground/50 font-medium">Navigating the fishing grounds...</p>
            </div>
        }>
            <MarketContent />
        </Suspense>
    );
}
