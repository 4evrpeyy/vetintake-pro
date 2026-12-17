import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VetIntake Pro — Pre-Visit Veterinary Visual Check-In',
  description:
    'Clinic-grade, mobile-first and lobby-iPad-ready veterinary pre-visit visual intake and English SOAP generator.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
