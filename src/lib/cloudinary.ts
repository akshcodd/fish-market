export async function uploadImage(file: File) {
    // 1. Check for Mock Mode
    if (process.env.NEXT_PUBLIC_MOCK_UPLOAD === "true") {
        console.log("🛠️ Mock Upload Enabled: Simulating success...");
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate delay
        return URL.createObjectURL(file); // Return local blob URL for temporary preview
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "fish_market_unsigned";

    // 2. Validate Configuration
    if (!cloudName) {
        throw new Error("Cloudinary Cloud Name is missing. Please check your .env file or enable NEXT_PUBLIC_MOCK_UPLOAD.");
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
                method: "POST",
                body: formData,
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.error?.message || response.statusText;
            console.error("❌ Cloudinary Error Details:", errorData);
            throw new Error(`Cloudinary Upload Failed: ${errorMessage}`);
        }

        const data = await response.json();
        return data.secure_url;
    } catch (error: any) {
        console.error("🚨 Image Upload Error:", error.message);
        throw error;
    }
}
