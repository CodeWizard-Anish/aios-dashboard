import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({ 
  subsets: ['latin'], 
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ['latin'], 
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata = {
  title: 'Next-Gen AI | Data Automation Platform',
  description: 'Advanced AI-driven data automation platform for modern teams.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-transparent text-arctic-powder antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}