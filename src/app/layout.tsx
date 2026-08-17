import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Traveler Connect - Match, Pay, Connect Safely',
  description: 'Find traveling companions for rides to specific locations on set budgets. Simple, peer-to-peer, and secure.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header>
          <div className="header-content">
            <h1>Traveler Connect</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Connecting travelers, safely and simply.
            </p>
          </div>
        </header>
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
