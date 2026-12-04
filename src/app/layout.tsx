import type { Metadata } from 'next';
import { StoreProvider } from '@/components/StoreProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'NEXORA | Online Shopping',
  description: 'Discover curated electronics, fashion, home living, accessories & fitness gear at NEXORA.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
