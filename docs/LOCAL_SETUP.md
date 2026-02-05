# PM Bazaar - Local Setup Guide

Follow these steps to get the project running on your local machine.

## Prerequisites
- **Node.js**: [Download and install Node.js (LTS version)](https://nodejs.org/)
- **Project Folder**: Ensure you are in the `c:\Users\DDS-PC2\Downloads\fish-market` directory.

## Step-by-Step Instructions

### 1. Open Terminal/CMD
- Go to the project folder in Windows Explorer.
- Click on the address bar at the top, type `cmd`, and press **Enter**.

### 2. Install Project Dependencies
Run this command to install all required libraries:
```bash
npm install
```
> [!NOTE]
> This might take a minute depending on your internet connection.

### 3. Generate Database Client
Run this to ensure the database connection is ready:
```bash
npx prisma generate
```

### 4. Start the Development Server
Run the following command to start the site:
```bash
npm run dev
```
> [!IMPORTANT]
> I have configured this command to use the **Webpack** engine instead of Turbopack. This ensures the site runs stably with the current Prisma configuration.

### 5. View the Website
Once you see the message `Ready in ...s`, open your browser and navigate to:
**[http://localhost:3000](http://localhost:3000)**

---

## 🛠️ Troubleshooting

### "Port 3000 is in use"
If you see an error saying port 3000 is already in use:
1. Press `Ctrl + C` in the terminal to stop any running processes.
2. Run this command to kill all active Node processes:
   ```cmd
   taskkill /F /IM node.exe
   ```
3. Run `npm run dev` again.

### Prisma Engine Errors
I have implemented **Data Mocking** on the homepage to avoid "Engine Validation" errors. If you need to re-enable real database fetching:
- Edit `src/app/page.tsx`.
- Uncomment the Prisma import and the database fetching logic.
- *Note: This may require additional environment troubleshooting on some systems.*
