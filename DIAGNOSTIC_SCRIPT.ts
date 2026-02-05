/**
 * DIAGNOSTIC SCRIPT FOR TYPEERROR DEBUGGING
 * 
 * This script helps identify the exact source of the "Cannot read properties of undefined (reading 'replace')" error.
 * 
 * INSTRUCTIONS:
 * 1. Run your dev server: npm run dev
 * 2. Open the homepage in your browser
 * 3. Open the browser console (F12)
 * 4. Copy the FULL error stack trace from the console
 * 5. Also check the terminal/server logs for any errors
 * 6. Share both the browser console error AND terminal error with me
 * 
 * WHAT TO LOOK FOR:
 * - The error stack trace will show the exact file and line number
 * - Look for patterns like:
 *   - at Object.replace (...)
 *   - at processEnv (...)
 *   - at Module.load (...)
 *   - at renderToHTML (...)
 * 
 * COMMON CAUSES:
 * - Missing or undefined environment variables being processed
 * - URL parameters or route segments being manipulated
 * - Metadata or configuration strings being transformed
 * - Image paths or asset URLs being normalized
 */

// Temporary error boundary to catch the error
if (typeof window !== 'undefined') {
    window.addEventListener('error', (event) => {
        if (event.message.includes('replace')) {
            console.error('=== REPLACE ERROR CAUGHT ===');
            console.error('Message:', event.message);
            console.error('Filename:', event.filename);
            console.error('Line:', event.lineno);
            console.error('Column:', event.colno);
            console.error('Stack:', event.error?.stack);
            console.error('========================');
        }
    });
}

export { };
