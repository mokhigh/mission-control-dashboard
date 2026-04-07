import { Inter } from 'next/font/google';
import ThemeRegistry from '@/components/providers/ThemeRegistry';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: 'Mission Control',
  description: 'Centralized AI agent orchestration dashboard',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
