# 🐟 Fish Market - Feature Verification Checklist

Follow this step-by-step guide to verify all features of the application, including the new updates from our Phase 1-3 implementation.

## 1. Authentication & Setup
1.  **Open the App**: Go to `http://localhost:3000`.
2.  **Sign Up (Customer)**:
    *   Click **Sign Up**.
    *   Create a new account (e.g., `user@test.com`, `password123`).
    *   Select role: **Customer**.
3.  **Sign Up (Retailer)**:
    *   Open an Incognito window or logout.
    *   Create another account (e.g., `seller@fish.com`, `password123`).
    *   Select role: **Partner** (Retailer).

## 2. Retailer Experience (Seller)
*Log in as the Retailer account you just created.*

### Retailer Dashboard
1.  Navigate to `/retailer/dashboard`.
2.  **Verify Stats**: Check that "Total Sales" and "Active Orders" are visible (might be 0 initially).

### Product Management
1.  Navigate to `/retailer/products`.
2.  **Add Product**: Click "Add Product".
3.  **Image Upload (Phase 3)**:
    *   Click the image upload area.
    *   Select a file from your computer.
    *   Verify the loading spinner appears and the image preview is shown.
4.  **Save**: Fill in name, price, stock and save.
5.  **Verify List**: Ensure the new product appears in your product list.

## 3. Admin Control (Phase 3)
*You need an ADMIN account. Since we don't have a signup for admins, you can manually update your role in the database or trust the verification flow if you have access.*

1.  Navigate to `/admin`.
    *   *Note*: If you get redirected, your user is not an Admin.
2.  **Verify Retailer**:
    *   Find your `seller@fish.com` retailer in the "Pending Approvals" list.
    *   Click the **Green Checkmark**.
    *   Verify they disappear from the pending list (status updated).

## 4. Customer Experience (Buyer)
*Log in as the Customer account.*

### User Profile (Phase 2)
1.  Click your avatar/name in the Navbar -> **Settings** (or go to `/profile`).
2.  **Add Address**:
    *   Click "Add New".
    *   Fill in details (e.g., "123 Ocean Drive").
    *   Check "Set as default".
    *   Click **Save Address**.
3.  **Verify**: Ensure the address card appears in your "Address Book".

### Shopping & Search
1.  Go to the **Market** page (`/market`).
2.  **Advanced Filter (Phase 3)**:
    *   Use the price slider to filter products.
    *   Click "Apply Filters".
    *   Verify the product list updates.
3.  **Cart**:
    *   Add the product you created as a Retailer to your cart.
    *   Go to Cart icon -> **Checkout**.
    *   Place the order.

### Order History (Phase 2)
1.  After checkout, go to `/dashboard` or `/dashboard/orders`.
2.  **Verify Order**:
    *   You should see your new order listed with "PENDING" status.
    *   Click/Expand to see the specific items you bought.

## 5. Technical Validation (Phase 1)
1.  **Skeleton Loading**: Refresh the Dashboard or Market page. notice the gray "pulse" loading state before data appears. This confirms the new Skeleton components are active.
