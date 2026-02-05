"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Package, Clock, ChevronRight, Loader2, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";

export default function OrderHistoryPage() {
    const { data: session } = useSession();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await fetch("/api/user/orders");
                const data = await res.json();
                // The API returns an array directly in the previous version, or { orders: [...] } in my improved version
                // I need to handle both or ensure the API consistency. The view_file showed it returns an array directly.
                // Wait, my improved version returns { orders }. The view_file showed the OLD version.
                // No, wait, step 356 view_file showed:
                // return NextResponse.json(orders);
                // So it returns an array directly!

                if (Array.isArray(data)) {
                    setOrders(data);
                } else if (data.orders) {
                    setOrders(data.orders);
                }
            } catch (error) {
                console.error("Failed to fetch orders:", error);
                toast.error("Failed to load orders");
            } finally {
                setLoading(false);
            }
        };

        if (session) fetchOrders();
    }, [session]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case "DELIVERED": return "bg-green-100 text-green-700";
            case "SHIPPED": return "bg-blue-100 text-blue-700";
            case "PROCESSING": return "bg-yellow-100 text-yellow-700";
            case "CANCELLED": return "bg-red-100 text-red-700";
            default: return "bg-gray-100 text-gray-700";
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="w-10 h-10 text-ocean-teal animate-spin" />
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">No orders yet</h2>
                <p className="text-gray-500 mb-8 max-w-md">
                    You haven't placed any orders yet. Start shopping to fill your kitchen with fresh catches!
                </p>
                <Link
                    href="/market"
                    className="bg-ocean-deep text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all"
                >
                    Start Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-black text-ocean-deep mb-8 flex items-center gap-3">
                <Package className="w-8 h-8 text-ocean-teal" />
                Order History
            </h1>

            <div className="space-y-4">
                {orders.map((order) => (
                    <Link
                        key={order.id}
                        href={`/dashboard/orders/${order.id}`}
                        className="block bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-ocean-teal/30 transition-all group"
                    >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-gray-900">Order #{order.id.slice(-8)}</span>
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${getStatusColor(order.status)}`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <Clock className="w-4 h-4" />
                                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                                        year: 'numeric', month: 'long', day: 'numeric'
                                    })}
                                </div>
                            </div>

                            <div className="flex items-center gap-8">
                                <div className="flex -space-x-3">
                                    {order.items.slice(0, 3).map((item: any) => (
                                        <div key={item.id} className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 overflow-hidden relative" title={item.product?.name}>
                                            {/* Using a placeholder if image is missing since product image might not be in the item directly depending on inclusion */}
                                            {/* The previous API code included product details, so we should have access */}
                                            {/* Ideally we use NextImage but for simplicity in this map */}
                                            <img
                                                src={item.product?.image || "/product-placeholder.png"}
                                                alt={item.product?.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                    {order.items.length > 3 && (
                                        <div className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                                            +{order.items.length - 3}
                                        </div>
                                    )}
                                </div>

                                <div className="text-right">
                                    <p className="text-xs text-gray-500 font-bold uppercase">Total</p>
                                    <p className="text-lg font-black text-ocean-deep">₹{order.totalAmount.toLocaleString()}</p>
                                </div>

                                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-ocean-teal transition-colors" />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
