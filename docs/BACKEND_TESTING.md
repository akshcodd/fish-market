# 🔍 Backend Testing Guide

This guide shows you how to verify that all backend APIs and database operations are working correctly.

## Method 1: Using Browser DevTools (Easiest)

### Step 1: Open DevTools
1. Open your site: `http://localhost:3000`
2. Press `F12` or Right-click → "Inspect"
3. Go to the **Network** tab

### Step 2: Test Authentication API
1. Navigate to `/login`
2. Try to sign up or log in
3. In Network tab, look for:
   - `POST /api/auth/callback/credentials` - Should return `200 OK`
   - Check the Response to see if user data is returned

### Step 3: Test Product APIs
1. Go to `/market` page
2. In Network tab, look for:
   - API calls fetching products
   - Status should be `200 OK`
   - Response should contain product data

### Step 4: Test Cart & Orders
1. Add items to cart
2. Go to checkout
3. In Network tab, look for:
   - `POST /api/orders` - Should return `200 OK`
   - Check Response for order confirmation

---

## Method 2: Direct API Testing with Browser

### Test Database Connection
Open browser and navigate to:
```
http://localhost:3000/api/test-db
```

**Expected Response:**
- If working: JSON with database stats
- If broken: Error message

### Test Individual Endpoints

#### 1. Get Products
```
http://localhost:3000/api/products
```
Should return: Array of products

#### 2. Get Categories
```
http://localhost:3000/api/categories
```
Should return: Array of categories

---

## Method 3: Using Terminal (Advanced)

### Test with curl (if installed)

```bash
# Test products endpoint
curl http://localhost:3000/api/products

# Test categories endpoint
curl http://localhost:3000/api/categories
```

### Check Database Directly

```bash
# Navigate to project folder
cd C:\Users\DDS-PC2\Downloads\fish-market

# Open Prisma Studio (Visual Database Browser)
npx prisma studio
```

This opens a web interface at `http://localhost:5555` where you can:
- View all database tables
- See actual data
- Verify records exist

---

## Method 4: Create a Test API Route

I can create a dedicated `/api/health` endpoint that checks:
- ✅ Database connection
- ✅ Total users
- ✅ Total products
- ✅ Total orders

Would you like me to create this health check endpoint?

---

## 🚨 Common Backend Issues

### Issue: "Cannot connect to database"
**Check:**
1. `dev.db` file exists in `prisma/` folder
2. Run: `npx prisma db push`

### Issue: "No products showing"
**Check:**
1. Run seed script: `npm run seed` (if exists)
2. Or manually add via Prisma Studio

### Issue: "Authentication not working"
**Check:**
1. `.env` has `AUTH_SECRET`
2. Server was restarted after adding env vars

---

## 📊 Quick Health Check Checklist

- [ ] Server starts without errors (`npm run dev`)
- [ ] Homepage loads at `http://localhost:3000`
- [ ] No errors in terminal console
- [ ] Network tab shows API calls returning 200
- [ ] Database file `dev.db` exists
- [ ] Can create an account
- [ ] Can log in
- [ ] Products are visible on `/market`

---

**Need Help?** Share:
1. Terminal output when running `npm run dev`
2. Any red errors in browser console (F12 → Console tab)
3. Network tab screenshot showing failed requests
