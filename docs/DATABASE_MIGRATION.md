# Database Migration Instructions

## Important: Run Database Migration

The Prisma schema has been updated to add new fields to the `Retailer` model. You need to run a migration to update your database.

### New Fields Added to Retailer Model:
- `phone` (String, optional)
- `email` (String, optional)
- `pickupAddress` (String, optional)
- `profilePicture` (String, optional)

### Migration Steps:

#### Option 1: Using Prisma Migrate (Recommended for Production)
```powershell
# Navigate to project directory
cd c:\Users\DDS-PC2\Downloads\fish-market

# Create and apply migration
npx prisma migrate dev --name add_retailer_contact_fields
```

#### Option 2: Using Prisma DB Push (Quick for Development)
```powershell
# Navigate to project directory
cd c:\Users\DDS-PC2\Downloads\fish-market

# Push schema changes directly to database
npx prisma db push
```

#### Option 3: If PowerShell Execution Policy Blocks npm
```powershell
# Run PowerShell as Administrator and execute:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then run the migration:
npx prisma db push
```

### After Migration:

1. **Regenerate Prisma Client**
   ```powershell
   npx prisma generate
   ```

2. **Restart Development Server**
   ```powershell
   npm run dev
   ```

### Verify Migration:

Check that the migration was successful:
```powershell
npx prisma studio
```

This will open Prisma Studio where you can verify the new fields exist in the Retailer table.

## Notes:

- The migration is **non-destructive** - it only adds new optional fields
- Existing data will not be affected
- All new fields are nullable, so existing retailers will have `null` values
- Retailers can update their profile information through the settings page
