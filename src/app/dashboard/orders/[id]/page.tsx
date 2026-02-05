"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react"; // Added import
import {
    ArrowLeft,
    Package,
    MapPin,
    CreditCard,
    Clock,
    CheckCircle,
    Loader2,
    Truck
} from "lucide-react";
import toast from "react-hot-toast";

export default function OrderDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session } = useSession(); // Added hook
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await fetch(`/api/orders/${params.id}`);
                if (!res.ok) throw new Error("Order not found");
                const data = await res.json();
                setOrder(data);
            } catch (error) {
                toast.error("Order not found");
                router.push("/dashboard/orders");
            } finally {
                setLoading(false);
            }
        };

        if (params.id) fetchOrder();
    }, [params.id, router]);

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="w-10 h-10 text-ocean-teal animate-spin" />
            </div>
        );
    }

    if (!order) return null;

    const steps = [
        { status: "PENDING", label: "Order Placed", date: order.createdAt },
        { status: "PROCESSING", label: "Processing", date: null },
        { status: "SHIPPED", label: "Out for Delivery", date: null },
        { status: "DELIVERED", label: "Delivered", date: null },
    ];

    const currentStepIndex = steps.findIndex(s => s.status === order.status);
    // Default to 0 if status not found (e.g. CANCELLED) or if it matches
    // Actually, let's just highlight based on status.

    const getStatusIndex = (status: string) => {
        if (status === "PENDING") return 0;
        if (status === "PROCESSING") return 1;
        if (status === "SHIPPED") return 2;
        if (status === "DELIVERED") return 3;
        return -1;
    };

    const activeIndex = getStatusIndex(order.status);

    return (
        <div className="space-y-8">
            <Link
                href="/dashboard/orders"
                className="inline-flex items-center gap-2 text-gray-500 hover:text-ocean-deep font-medium transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Orders
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-ocean-deep mb-2">Order #{order.id.slice(-8)}</h1>
                    <p className="text-gray-500">
                        Placed on {new Date(order.createdAt).toLocaleDateString("en-US", {
                            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                        })}
                    </p>
                </div>
                <div className="text-right">
                    <span className="text-sm font-bold text-gray-400 uppercase tracking-wider block mb-1">Total Amount</span>
                    <span className="text-3xl font-black text-ocean-teal">₹{order.totalAmount.toLocaleString()}</span>
                </div>
            </div>

            {/* Status Tracker */}
            {order.status !== "CANCELLED" && (
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div className="relative">
                        {/* Progress Bar Background */}
                        <div className="absolute top-5 left-0 right-0 h-1 bg-gray-100 rounded-full" />

                        {/* Active Progress Bar */}
                        <div
                            className="absolute top-5 left-0 h-1 bg-ocean-teal rounded-full transition-all duration-1000"
                            style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
                        />

                        <div className="relative flex justify-between">
                            {steps.map((step, idx) => {
                                const isCompleted = idx <= activeIndex;
                                const isCurrent = idx === activeIndex;

                                return (
                                    <div key={step.status} className="flex flex-col items-center">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 z-10 transition-all ${isCompleted
                                            ? "bg-ocean-teal border-white text-white shadow-lg"
                                            : "bg-white border-gray-100 text-gray-300"
                                            }`}>
                                            {isCompleted ? <CheckCircle className="w-5 h-5" /> : <div className="w-3 h-3 rounded-full bg-gray-200" />}
                                        </div>
                                        <span className={`mt-3 text-xs font-bold uppercase tracking-wider ${isCurrent ? "text-ocean-deep" : "text-gray-400"
                                            }`}>
                                            {step.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {order.status === "CANCELLED" && (
                <div className="bg-red-50 border border-red-100 p-6 rounded-2xl flex items-center gap-4 text-red-700">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                        <Package className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">Order Cancelled</h3>
                        <p className="text-red-600/80">This order has been cancelled. If you have any questions, please contact support.</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Order Items */}
                <div className="md:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <Package className="w-5 h-5 text-ocean-teal" />
                            Items Ordered
                        </h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {order.items.map((item: any) => (
                            <div key={item.id} className="p-6 flex items-center gap-4">
                                <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden shrink-0 relative">
                                    <img
                                        src={item.product?.image || "/product-placeholder.png"}
                                        alt={item.product?.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-900 text-lg">{item.product?.name}</h3>
                                    <p className="text-sm text-gray-500">Sold by {item.product?.retailer?.storeName}</p>
                                    <div className="mt-1 font-medium text-gray-600">
                                        {item.quantity} x ₹{item.price.toLocaleString()}
                                    </div>
                                </div>
                                <div className="text-right font-black text-xl text-ocean-deep">
                                    ₹{(item.quantity * item.price).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Order Info */}
                <div className="space-y-6">
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-ocean-teal" />
                            Delivery Details
                        </h2>
                        <div className="space-y-1 text-gray-600">
                            <p className="font-medium text-gray-900">{session?.user?.name}</p>
                            <p>123 Ocean Drive, Marina Bay</p>
                            <p>Mumbai, Maharashtra - 400001</p>
                            <p>India</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-ocean-teal" />
                            Payment Info
                        </h2>
                        <div className="flex items-center gap-3 text-gray-600">
                            <div className="w-10 h-6 bg-gray-100 rounded border border-gray-200 flex items-center justify-center font-bold text-[10px] uppercase">
                                Visa
                            </div>
                            <span>**** 4242</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
