'use client';

import { Toaster } from 'react-hot-toast';

export function ToastProvider() {
    return (
        <Toaster
            position="top-right"
            toastOptions={{
                duration: 4000,
                style: {
                    background: '#fff',
                    color: '#0f172a',
                    padding: '16px',
                    borderRadius: '16px',
                    border: '2px solid #e2e8f0',
                    fontWeight: '600',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                },
                success: {
                    iconTheme: {
                        primary: '#00b894',
                        secondary: '#fff',
                    },
                    style: {
                        border: '2px solid #00b894',
                    },
                },
                error: {
                    iconTheme: {
                        primary: '#ff7675',
                        secondary: '#fff',
                    },
                    style: {
                        border: '2px solid #ff7675',
                    },
                },
            }}
        />
    );
}
