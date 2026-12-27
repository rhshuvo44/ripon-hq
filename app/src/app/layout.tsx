import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ripon Web Tech Office',
  description: 'Windows desktop app for personal productivity and developer operations with AI agents and Bangla UI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className="dark">
      <body className="min-h-screen bg-office-dark text-foreground antialiased selection:bg-blue-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
