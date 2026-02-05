"use client";

import { useState } from "react";
import { uploadImage } from "@/lib/cloudinary";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import NextImage from "next/image";

interface ImageUploadProps {
    value: string;
    onChange: (url: string) => void;
    disabled?: boolean;
}

export default function ImageUpload({ value, onChange, disabled }: ImageUploadProps) {
    const [loading, setLoading] = useState(false);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setLoading(true);
            try {
                const url = await uploadImage(e.target.files[0]);
                onChange(url);
            } catch (error) {
                console.error("Upload failed", error);
            } finally {
                setLoading(false);
            }
        }
    };

    if (value) {
        return (
            <div className="relative w-full h-64 rounded-2xl overflow-hidden border-2 border-ocean-teal/20 group">
                <NextImage src={value} fill alt="Upload" className="object-cover" />
                <button
                    onClick={() => onChange("")}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    type="button"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        );
    }

    return (
        <div className="w-full h-64 border-2 border-dashed border-gray-300 hover:border-ocean-teal transition-colors rounded-2xl flex flex-col items-center justify-center bg-gray-50 hover:bg-ocean-teal/5 cursor-pointer relative">
            <input
                type="file"
                onChange={handleUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
                disabled={disabled || loading}
            />
            {loading ? (
                <div className="flex flex-col items-center text-ocean-teal">
                    <Loader2 className="w-10 h-10 animate-spin mb-2" />
                    <span className="font-bold text-sm">Uploading...</span>
                </div>
            ) : (
                <div className="flex flex-col items-center text-gray-400">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                        <Upload className="w-8 h-8" />
                    </div>
                    <span className="font-bold">Click to upload image</span>
                    <span className="text-xs mt-1">or drag and drop</span>
                </div>
            )}
        </div>
    );
}
