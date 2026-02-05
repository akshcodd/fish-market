import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import ExcelJS from "exceljs";

export async function GET() {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const retailers = await prisma.retailer.findMany({ include: { user: true } });
        const customers = await prisma.user.findMany({ where: { role: "CUSTOMER" } });

        const workbook = new ExcelJS.Workbook();

        // Retailers Sheet
        const retailerSheet = workbook.addWorksheet("Retailers");
        retailerSheet.columns = [
            { header: "ID", key: "id", width: 30 },
            { header: "Store Name", key: "storeName", width: 25 },
            { header: "Email", key: "email", width: 30 },
            { header: "Fee Paid", key: "feePaid", width: 10 },
            { header: "Joined At", key: "createdAt", width: 20 },
        ];
        retailers.forEach(r => {
            retailerSheet.addRow({
                id: r.id,
                storeName: r.storeName,
                email: r.user.email,
                feePaid: r.registrationFeePaid ? "Yes" : "No",
                createdAt: r.createdAt.toISOString(),
            });
        });

        // Customers Sheet
        const customerSheet = workbook.addWorksheet("Customers");
        customerSheet.columns = [
            { header: "ID", key: "id", width: 30 },
            { header: "Name", key: "name", width: 25 },
            { header: "Email", key: "email", width: 30 },
            { header: "Joined At", key: "createdAt", width: 20 },
        ];
        customers.forEach(c => {
            customerSheet.addRow({
                id: c.id,
                name: c.name || "N/A",
                email: c.email,
                createdAt: c.createdAt.toISOString(),
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Content-Disposition": 'attachment; filename="PMBazaar_Data.xlsx"',
            },
        });
    } catch (error) {
        console.error("Export Error:", error);
        return NextResponse.json({ error: "Failed to export data" }, { status: 500 });
    }
}
