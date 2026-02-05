import RetailerSidebar from "@/components/retailer/RetailerSidebar";

export default function RetailerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-gray-50/50">
            <RetailerSidebar />
            <div className="flex-1 ml-72">
                {children}
            </div>
        </div>
    );
}
