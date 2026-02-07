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

## Step 3: Connect to Vercel
1. Go to [Vercel.com](https://vercel.com) and sign up using your GitHub account.
2. Click the **"Add New..."** button and select **"Project"**.
3. You will see your GitHub project in the list. Click **"Import"**.

## Step 4: Set Your Secret Keys (Environment Variables)
Before you click "Deploy", look for a section called **"Environment Variables"**. You need to add these values so your site works:

| Key | What to Put There |
| :--- | :--- |
| `AUTH_SECRET` | Click [this link](https://generate-secret.vercel.app/32) to get a random code and paste it. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Your Cloudinary "Cloud Name". |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Your Cloudinary "Upload Preset". |
| `DATABASE_URL` | For now, use `file:./prisma/dev.db`. |

*Note: For a professional store, you should eventually move from the "file" database to a "Cloud Database" (like Vercel Postgres), but this works for starting out!*

## Step 5: Launch!
1. Click the **"Deploy"** button.
2. Wait about 2–3 minutes for the blue bars to finish.
3. **Congratulations!** Your site is now live. Vercel will give you a link (like `fish-market.vercel.app`).

## How to Update Your Site
Whenever you change something in your code and save it to GitHub, Vercel will **automatically** update your live website. You don't have to do anything else!

---

### Need Help?
- **Cloudinary**: If you don't have this, your images won't save. Create a free account at [Cloudinary.com](https://cloudinary.com).
- **Database**: If you see a "Prisma" error, make sure you clicked "Import" on the right GitHub folder.
