import type { ReactNode } from 'react';
import Footer from '../components/Footer';
import LanguageBar from '../components/LanguageBar';
import Navbar from '../components/Navbar';

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EF] text-[#273642]">
      <Navbar />
      <LanguageBar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
