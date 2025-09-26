import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'UpDown - Real-Time Stock Dashboard',
  description:
    'Track real-time stock prices, view historical charts, and analyze market data with our comprehensive stock dashboard.',
  keywords: 'stocks, real-time, dashboard, finance, trading, market data',
  authors: [{ name: 'UpDown Team' }],
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
