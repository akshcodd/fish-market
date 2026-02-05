'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'success' | 'info';
    showInput?: boolean;
    inputPlaceholder?: string;
    onInputChange?: (value: string) => void;
}

export function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'info',
    showInput = false,
    inputPlaceholder = '',
    onInputChange,
}: ConfirmModalProps) {
    const icons = {
        danger: AlertTriangle,
        success: CheckCircle,
        info: Info,
    };

    const colors = {
        danger: {
            icon: 'text-red-600',
            bg: 'bg-red-50',
            button: 'bg-red-600 hover:bg-red-700',
        },
        success: {
            icon: 'text-green-600',
            bg: 'bg-green-50',
            button: 'bg-green-600 hover:bg-green-700',
        },
        info: {
            icon: 'text-blue-600',
            bg: 'bg-blue-50',
            button: 'bg-ocean-deep hover:bg-ocean-teal',
        },
    };

    const Icon = icons[type];
    const colorScheme = colors[type];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Close button */}
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>

                            {/* Icon */}
                            <div className={`w-16 h-16 ${colorScheme.bg} rounded-2xl flex items-center justify-center mb-6`}>
                                <Icon className={`w-8 h-8 ${colorScheme.icon}`} />
                            </div>

                            {/* Content */}
                            <h3 className="text-2xl font-black text-ocean-deep mb-3">{title}</h3>
                            <p className="text-gray-600 mb-6 leading-relaxed">{message}</p>

                            {/* Optional input */}
                            {showInput && (
                                <input
                                    type="text"
                                    placeholder={inputPlaceholder}
                                    onChange={(e) => onInputChange?.(e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-ocean-teal outline-none transition-colors mb-6 font-medium"
                                />
                            )}

                            {/* Actions */}
                            <div className="flex gap-3">
                                <button
                                    onClick={onClose}
                                    className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-all active:scale-95"
                                >
                                    {cancelText}
                                </button>
                                <button
                                    onClick={onConfirm}
                                    className={`flex-1 px-6 py-3 ${colorScheme.button} text-white rounded-xl font-bold transition-all active:scale-95 shadow-lg`}
                                >
                                    {confirmText}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
