# 🔧 Admin Panel Access Fix

## Problem: "Admin panel is not working"

The admin panel requires a user with `role = "ADMIN"` in the database. By default, new signups create CUSTOMER or RETAILER accounts, not ADMIN.

---

## ✅ Solution: Create an Admin Account

### Option 1: Using Prisma Studio (Visual Tool - EASIEST)

1. **Open Prisma Studio:**
   ```bash
   npx prisma studio
   ```
   This opens a web interface at `http://localhost:5555`

2. **Navigate to the `User` table** (click "User" in the left sidebar)

3. **Find your account** (search by email)

4. **Click on your user row** to edit

5. **Change the `role` field:**
   - Current value: `CUSTOMER` or `RETAILER`
   - New value: `ADMIN`

6. **Click "Save 1 change"**

7. **Close Prisma Studio** and **restart your dev server**

8. **Log out and log back in** to refresh your session

9. **Navigate to:** `http://localhost:3000/admin`

---

### Option 2: Using Database Command (Advanced)

If you know your user's email:

```bash
# Navigate to project folder
cd C:\Users\DDS-PC2\Downloads\fish-market

# Run this command (replace YOUR_EMAIL with your actual email)
npx prisma db execute --stdin <<< "UPDATE User SET role = 'ADMIN' WHERE email = 'YOUR_EMAIL@example.com';"
```

---

### Option 3: Create Admin via Seed Script

I can create a seed script that automatically creates an admin account with:
- Email: `admin@fishmarket.com`
- Password: `admin123`
- Role: `ADMIN`

Would you like me to create this script?

---

## 🔍 How to Check Your Current Role

1. Open browser DevTools (F12)
2. Go to Console tab
3. Type: `console.log(session)` (if logged in)
4. Look for `user.role` - it should say `ADMIN`

---

## 🚨 Common Issues

### Issue: "Still redirecting after changing role"
**Fix:** 
1. Clear browser cookies
2. Log out completely
3. Log back in
4. Try `/admin` again

### Issue: "Can't access Prisma Studio"
**Fix:**
1. Make sure dev server is NOT running
2. Run `npx prisma studio` in a separate terminal
3. Access `http://localhost:5555`

---

## 📝 Quick Checklist

- [ ] User exists in database
- [ ] User role is set to `ADMIN` (not CUSTOMER or RETAILER)
- [ ] Logged out and logged back in
- [ ] Cleared browser cache/cookies
- [ ] Navigating to `http://localhost:3000/admin`

---

**Which option would you like to use?** I recommend **Option 1 (Prisma Studio)** as it's the easiest and most visual.
