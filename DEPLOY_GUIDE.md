# Zero-Coding Guide: How to Make Your Site Live on Vercel

This guide will help you launch your "Fish Market" website on the internet using Vercel. You don't need to write any code; just follow these simple steps!

## Step 1: Create a Project Folder (Repository) on GitHub
1. Log in to [GitHub.com](https://github.com).
2. Look for a **green button** that says **"New"** (it's usually near the top-left or top-right of your dashboard).
3. In the **"Repository name"** box, type `fish-market`.
4. Leave everything else as it is (make sure it's set to **Public** so Vercel can see it).
5. Scroll down and click the big green **"Create repository"** button.

## Step 2: Upload Your Website Files
*There are two ways to do this. For zero coding, use the first one!*

**Option A: Simple Drag and Drop (Recommended)**
1. On your new repository page, click the link that says **"generating static pages"** or **"uploading an existing file"**.
2. Open your computer's file folder where the "fish-market" project is.
3. Select **all the files and folders** inside your "fish-market" folder (press `Ctrl + A`).
4. **Drag and drop** them onto the GitHub website.
5. Wait for the green progress bar to finish.
6. Scroll down, type "Initial upload" in the box, and click **"Commit changes"**.

**Option B: Using GitHub Desktop (Easier for large projects)**
1. Download [GitHub Desktop](https://desktop.github.com).
2. Sign in and select **"Add Local Repository"**.
3. Point it to your "fish-market" folder.
4. Click **"Publish repository"**.

## Step 3: Get Your Image Keys (Cloudinary)
*You need this so your website can store pictures.*

1. **Sign Up**: Go to [cloudinary.com](https://cloudinary.com) and sign up for free.
2. **Dashboard**: Once logged in, look at the top-left of your "Dashboard" page.
    - You will see **"Cloud Name"**. Copy this text. (This is for `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`).
3. **Settings**: Click the **Settings icon** (gear ⚙️) at the bottom-left of the menu.
4. **Upload**: Click the **"Upload"** tab.
5. **Add Preset**: Scroll down to "Upload presets" and click **"Add upload preset"**.
    - **Signing Mode**: Change this to **"Unsigned"**.
    - **Name**: Copy the name you see (or type a new one like `fish-market`). This is for `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`.
    - Click **"Save"**.

## Step 4: Create a Free Database (Vercel Postgres)
*This is required because you cannot save new users to a file on the internet.*

1. In your Vercel Project Dashboard, click the **"Storage"** tab at the top.
2. Click **"Connect Store"** → Select **"Postgres"** → Click **"Continue"**.
3. Accept the terms and click **"Create"**.
4. Give it a name (like `fish-market-db`) and verify that the region is close to you (e.g., Washington D.C. or Mumbai).
5. Click **"Create & Continue"**.
6. **Important:** On the next screen, scroll down to find the **"Quickstart"** or **".env.local"** section.
    - Click **"Show Secret"**.
    - Look for `POSTGRES_PRISMA_URL` or simply `POSTGRES_URL`.
    - **Copy this long text** (it starts with `postgres://...`). This will be your new **Value** for `DATABASE_URL`.

## Step 5: Connect to Vercel (If not already done)
*(If you are already inside the project, you can skip this)*

## Step 6: Add Your Secret Keys (Project Settings)
Before you click "Deploy" (or if you need to update settings), go to **Settings** → **Environment Variables**.

For each setting below, copy the **KEY** into the first box, and the **VALUE** into the second box.

---

### Box Set 1: Authentication
**KEY:** 
```text
AUTH_SECRET
```
**VALUE:** 
*(Click [this link](https://generate-secret.vercel.app/32), copy the long text you see, and paste it here)*

---

### Box Set 2: Cloudinary Name
**KEY:** 
```text
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
```
**VALUE:** 
*(Paste your Cloudinary Cloud Name here)*

---

### Box Set 3: Cloudinary Upload Preset
**KEY:** 
```text
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
```
**VALUE:** 
*(Paste your Cloudinary Upload Preset here)*

---

### Box Set 4: Database URL
**KEY:** 
```text
DATABASE_URL
```
**VALUE:** 
*(Paste the `postgres://...` link you copied in Step 4)*

---

This is the easiest way to start, but remember: since this is a "file" database, any data you save (like new users) might be erased when the website updates. For a real business, you'll eventually want to connect a "Cloud Database" (I can help you with that later!).

> [!TIP]
> Just copy the names from the **Key** column into the first box on Vercel, and paste the corresponding code into the **Value** box.

## Step 6: Launch!
1. Click the **"Deploy"** button.
2. Wait about 2–3 minutes for the blue bars to finish.
3. **Congratulations!** Your site is now live. Vercel will give you a link (like `fish-market.vercel.app`).

## How to Update Your Site
Whenever you change something in your code and save it to GitHub, Vercel will **automatically** update your live website. You don't have to do anything else!

---

### Need Help?
- **Cloudinary**: If you don't have this, your images won't save. Create a free account at [Cloudinary.com](https://cloudinary.com).
- **Database**: If you see a "Prisma" error, make sure you clicked "Import" on the right GitHub folder.
