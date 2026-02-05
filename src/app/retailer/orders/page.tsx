"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

import { motion } from "framer-motion";
import {
    Package,
    Truck,
    CheckCircle2,
    Clock,
    Search,
    Filter,
    Download,
    AlertCircle,
    Loader2,
    ArrowRight
} from "lucide-react";
import ExcelJS from "exceljs";
import toast from "react-hot-toast";

export default function RetailerOrders() {
    const { data: session, status } = useSession();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchOrders = async () => {
        try {
            const res = await fetch("/api/retailer/orders");
            const data = await res.json();
            if (Array.isArray(data)) {
                setOrders(data);
            }
        } catch (error) {
            console.error("Failed to fetch orders:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (session) fetchOrders();
    }, [session]);

    const filteredOrders = orders.filter(o =>
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.items.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleExportExcel = async () => {
        if (orders.length === 0) {
            toast.error("No orders to export");
            return;
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Orders");

        // Define Columns
        worksheet.columns = [
            { header: "Order ID", key: "id", width: 20 },
            { header: "Customer Name", key: "customer", width: 30 },
            { header: "Customer Email", key: "customerEmail", width: 30 },
            { header: "Items", key: "items", width: 50 },
            { header: "Total Amount (INR)", key: "total", width: 20 },
            { header: "Status", key: "status", width: 15 },
            { header: "Date", key: "date", width: 20 },
            { header: "Shipping Address", key: "address", width: 50 }
        ];

        // Add Rows
        orders.forEach(order => {
            worksheet.addRow(order);
        });

        // Style header
        worksheet.getRow(1).font = { bold: true };

        // Generate and download
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = window.URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `orders_${new Date().toISOString().split('T')[0]}.xlsx`;
        anchor.click();
        window.URL.revokeObjectURL(url);
        toast.success("Excel exported successfully!");
    };
    return (
        <main className="p-10 bg-white/40 min-h-screen">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-black text-ocean-deep mb-2">
                        Order <span className="text-ocean-teal italic">Fulfillment</span>
                    </h1>
                    <p className="text-foreground/50 font-medium">Keep track of your sales and deliver happiness.</p>
                </div>
                <button
                    onClick={handleExportExcel}
                    className="bg-white border-2 border-ocean-deep/10 text-ocean-deep px-8 py-4 rounded-2xl font-black text-lg flex items-center gap-3 hover:bg-ocean-deep/5 transition-all outline-none"
                >
                    <Download className="w-6 h-6" />
                    Export to Excel
                </button>
            </header>

            {/* Quick Summary */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                {[
                    { label: "New Orders", count: "12", icon: AlertCircle, color: "text-orange-500" },
                    { label: "Processing", count: "08", icon: Package, color: "text-purple-500" },
                    { label: "Shipped Today", count: "04", icon: Truck, color: "text-blue-500" },
                    { label: "Completed", count: "124", icon: CheckCircle2, color: "text-green-500" },
                ].map((sum, i) => (
                    <div key={i} className="glass-card p-6 flex flex-col items-center justify-center text-center">
                        <sum.icon className={`w-8 h-8 ${sum.color} mb-3`} />
                        <h4 className="text-2xl font-black text-ocean-deep leading-none mb-1">
                            {sum.label === "Completed" ? orders.filter(o => o.status === "DELIVERED").length :
                                sum.label === "Processing" ? orders.filter(o => o.status === "PROCESSING").length :
                                    sum.label === "Shipped Today" ? orders.filter(o => o.status === "SHIPPED").length :
                                        orders.filter(o => o.status === "PENDING").length}
                        </h4>
                        <p className="text-[10px] font-black uppercase text-foreground/40 tracking-widest">{sum.label}</p>
                    </div>
                ))}
            </section>

            {/* Content */}
            <section className="glass-card">
                <div className="p-8 border-b border-gray-50 flex flex-wrap items-center justify-between gap-6">
                    <h3 className="text-2xl font-black text-ocean-deep">Live Feed</h3>
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="relative min-w-[300px]">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/40 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search orders..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-xl py-3 pl-12 pr-4 outline-none font-medium text-sm"
                            />
                        </div>
                        <button className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                            <Filter className="w-5 h-5 text-ocean-teal" />
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="p-8 text-[10px] font-black uppercase text-foreground/40 tracking-widest">Order ID</th>
                                <th className="p-8 text-[10px] font-black uppercase text-foreground/40 tracking-widest">Customer</th>
                                <th className="p-8 text-[10px] font-black uppercase text-foreground/40 tracking-widest">Product(s)</th>
                                <th className="p-8 text-[10px] font-black uppercase text-foreground/40 tracking-widest">Amount</th>
                                <th className="p-8 text-[10px] font-black uppercase text-foreground/40 tracking-widest">Status</th>
                                <th className="p-8 text-[10px] font-black uppercase text-foreground/40 tracking-widest">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-20 text-center">
                                        <div className="flex flex-col items-center gap-4 text-foreground/20">
                                            <Package className="w-16 h-16" />
                                            <p className="text-lg font-bold">No orders found matches your criteria.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order, i) => (
                                    <motion.tr
                                        key={order.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="hover:bg-ocean-teal/[0.01] transition-colors cursor-pointer"
                                    >
                                        <td className="p-8 font-mono font-black text-ocean-deep text-sm">{order.id}</td>
                                        <td className="p-8 font-bold text-ocean-deep">{order.customer}</td>
                                        <td className="p-8 text-sm text-foreground/60 font-medium max-w-[200px] truncate">{order.items}</td>
                                        <td className="p-8 font-black text-ocean-deep">₹{order.total.toLocaleString('en-IN')}</td>
                                        <td className="p-8">
                                            <span className={`flex items-center gap-2 px-4 py-2 rounded-2xl w-fit ${order.status === "DELIVERED" ? "bg-green-100 text-green-600" :
                                                order.status === "SHIPPED" ? "bg-blue-100 text-blue-600" :
                                                    order.status === "PENDING" ? "bg-orange-100 text-orange-600" :
                                                        "bg-purple-100 text-purple-600"
                                                } text-[10px] font-black uppercase tracking-wider`}>
                                                {order.status === "DELIVERED" ? <CheckCircle2 className="w-4 h-4" /> :
                                                    order.status === "SHIPPED" ? <Truck className="w-4 h-4" /> :
                                                        order.status === "PENDING" ? <Clock className="w-4 h-4" /> :
                                                            <Package className="w-4 h-4" />}
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="p-8 text-sm font-bold text-foreground/40">{order.date}</td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}
