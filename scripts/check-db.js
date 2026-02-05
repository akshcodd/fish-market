const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
const db = new Database(dbPath);

try {
    const users = db.prepare('SELECT COUNT(*) as count FROM User').get();
    const retailers = db.prepare('SELECT COUNT(*) as count FROM Retailer').get();
    const products = db.prepare('SELECT COUNT(*) as count FROM Product').get();
    const productsWithStock = db.prepare('SELECT COUNT(*) as count FROM Product WHERE stock > 0').get();

    console.log(JSON.stringify({
        users: users.count,
        retailers: retailers.count,
        products: products.count,
        productsWithStock: productsWithStock.count
    }, null, 2));

    if (products.count > 0) {
        const sample = db.prepare(`
      SELECT p.name, p.price, p.stock, r.storeName 
      FROM Product p 
      JOIN Retailer r ON p.retailerId = r.id 
      LIMIT 1
    `).get();
        console.log("\nSample Product:", JSON.stringify(sample, null, 2));
    }
} catch (e) {
    console.error("Direct SQLite error:", e);
} finally {
    db.close();
}
