"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Plus, Trash2, Home, User, Loader2, Edit2, X } from "lucide-react";
import { useRouter } from "next/navigation";

interface Address {
    id: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    isDefault: boolean;
}

export default function ProfilePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "India",
        isDefault: false
    });

    useEffect(() => {
        if (status === "unauthenticated") router.push("/login");
        if (session) fetchAddresses();
    }, [session, status, router]);

    const fetchAddresses = async () => {
        try {
            const res = await fetch("/api/user/address");
            const data = await res.json();
            setAddresses(data);
        } catch (error) {
            console.error(error);
            showNotification('error', 'Failed to fetch addresses');
        } finally {
            setLoading(false);
        }
    };

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleAddAddress = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("/api/user/address", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                await fetchAddresses();
                setIsAdding(false);
                setFormData({ street: "", city: "", state: "", zipCode: "", country: "India", isDefault: false });
                showNotification('success', 'Address added successfully');
            } else {
                showNotification('error', 'Failed to add address');
            }
        } catch (error) {
            console.error(error);
            showNotification('error', 'Failed to add address');
        } finally {
            setLoading(false);
        }
    };

    const handleEditAddress = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingId) return;
        setLoading(true);
        try {
            const res = await fetch(`/api/user/address/${editingId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                await fetchAddresses();
                setEditingId(null);
                setFormData({ street: "", city: "", state: "", zipCode: "", country: "India", isDefault: false });
                showNotification('success', 'Address updated successfully');
            } else {
                showNotification('error', 'Failed to update address');
            }
        } catch (error) {
            console.error(error);
            showNotification('error', 'Failed to update address');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAddress = async (id: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/user/address/${id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                await fetchAddresses();
                setDeleteConfirm(null);
                showNotification('success', 'Address deleted successfully');
            } else {
                showNotification('error', 'Failed to delete address');
            }
        } catch (error) {
            console.error(error);
            showNotification('error', 'Failed to delete address');
        } finally {
            setLoading(false);
        }
    };

    const startEdit = (addr: Address) => {
        setEditingId(addr.id);
        setFormData({
            street: addr.street,
            city: addr.city,
            state: addr.state,
            zipCode: addr.zipCode,
            country: addr.country,
            isDefault: addr.isDefault
        });
        setIsAdding(false);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setFormData({ street: "", city: "", state: "", zipCode: "", country: "India", isDefault: false });
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen pt-32 flex justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-ocean-teal" />
            </div>
        );
    }

    return (
        <main className="min-h-screen pt-32 pb-20 px-6 max-w-6xl mx-auto">
            {/* Notification */}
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
                <h1 className="text-4xl font-black text-ocean-deep mb-2">My Profile</h1>
                <p className="text-foreground/50">Manage your shipping details and account preferences.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Profile Card */}
                <section className="glass-card p-8 h-fit">
                    <div className="flex flex-col items-center text-center">
                        <div className="w-24 h-24 bg-ocean-teal/10 rounded-full flex items-center justify-center text-ocean-teal mb-4">
                            <User className="w-10 h-10" />
                        </div>
                        <h2 className="text-xl font-bold text-ocean-deep">{session?.user?.name}</h2>
                        <p className="text-sm text-foreground/50 mb-6">{session?.user?.email}</p>
                        <div className="w-full bg-ocean-teal/5 p-4 rounded-xl text-left">
                            <span className="text-xs font-bold uppercase text-ocean-teal tracking-wider block mb-1">Account Type</span>
                            <span className="font-bold text-ocean-deep">{session?.user?.role}</span>
                        </div>
                    </div>
                </section>

                {/* Address Book */}
                <section className="md:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-bold text-ocean-deep flex items-center gap-2">
                            <MapPin className="w-6 h-6 text-ocean-teal" />
                            Address Book
                        </h3>
                        <button
                            onClick={() => {
                                setIsAdding(!isAdding);
                                setEditingId(null);
                                setFormData({ street: "", city: "", state: "", zipCode: "", country: "India", isDefault: false });
                            }}
                            className="flex items-center gap-2 text-sm font-bold text-ocean-teal hover:bg-ocean-teal/5 px-4 py-2 rounded-xl transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Add New
                        </button>
                    </div>

                    {(isAdding || editingId) && (
                        <motion.form
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            onSubmit={editingId ? handleEditAddress : handleAddAddress}
                            className="glassmorphism p-6 rounded-2xl mb-8 border border-ocean-teal/20"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="font-bold text-ocean-deep">
                                    {editingId ? 'Edit Address' : 'Add New Address'}
                                </h4>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsAdding(false);
                                        cancelEdit();
                                    }}
                                    className="p-1 hover:bg-gray-100 rounded-lg"
                                >
                                    <X className="w-5 h-5 text-foreground/40" />
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <input required placeholder="Street Address" className="input-field" value={formData.street} onChange={e => setFormData({ ...formData, street: e.target.value })} />
                                <input required placeholder="City" className="input-field" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
                                <input required placeholder="State" className="input-field" value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} />
                                <input required placeholder="Zip Code" className="input-field" value={formData.zipCode} onChange={e => setFormData({ ...formData, zipCode: e.target.value })} />
                            </div>
                            <label className="flex items-center gap-2 mb-6 cursor-pointer">
                                <input type="checkbox" checked={formData.isDefault} onChange={e => setFormData({ ...formData, isDefault: e.target.checked })} className="w-4 h-4 text-ocean-teal rounded" />
                                <span className="text-sm font-bold text-foreground/70">Set as default shipping address</span>
                            </label>
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => { setIsAdding(false); cancelEdit(); }} className="px-4 py-2 rounded-xl font-bold text-foreground/50 hover:bg-gray-100">Cancel</button>
                                <button type="submit" className="px-6 py-2 rounded-xl bg-ocean-teal text-white font-bold hover:shadow-lg transition-all">
                                    {editingId ? 'Update Address' : 'Save Address'}
                                </button>
                            </div>
                        </motion.form>
                    )}

                    <div className="grid gap-4">
                        {addresses.map((addr) => (
                            <div key={addr.id} className="relative glass-card p-6 flex items-start justify-between group">
                                <div className="flex gap-4">
                                    <div className={`mt-1 p-2 rounded-lg ${addr.isDefault ? "bg-ocean-teal text-white" : "bg-gray-100 text-foreground/40"}`}>
                                        <Home className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="font-bold text-ocean-deep">{addr.street}</span>
                                            {addr.isDefault && <span className="text-[10px] font-black bg-ocean-teal/10 text-ocean-teal px-2 py-0.5 rounded-full uppercase tracking-wider">Default</span>}
                                        </div>
                                        <p className="text-sm text-foreground/60">{addr.city}, {addr.state} {addr.zipCode}</p>
                                        <p className="text-xs text-foreground/40 font-bold uppercase tracking-widest mt-2">{addr.country}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => startEdit(addr)}
                                        className="p-2 text-ocean-teal hover:bg-ocean-teal/10 rounded-lg transition-all"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => setDeleteConfirm(addr.id)}
                                        className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Delete Confirmation */}
                                <AnimatePresence>
                                    {deleteConfirm === addr.id && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-2xl flex items-center justify-center p-6 z-10"
                                        >
                                            <div className="text-center">
                                                <p className="font-bold text-ocean-deep mb-4">Delete this address?</p>
                                                <div className="flex gap-2 justify-center">
                                                    <button
                                                        onClick={() => setDeleteConfirm(null)}
                                                        className="px-4 py-2 rounded-xl font-bold text-foreground/50 hover:bg-gray-100"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteAddress(addr.id)}
                                                        className="px-4 py-2 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                        {addresses.length === 0 && !loading && !isAdding && (
                            <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-3xl">
                                <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p className="text-foreground/40 font-bold">No addresses saved yet.</p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}
