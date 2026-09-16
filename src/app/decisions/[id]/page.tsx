'use client';

import DecisionDetailPage from '@/app/app/decisions/[id]/page';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function Page() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FBFBFD] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-8 py-8 sm:py-12">
        <DecisionDetailPage />
      </main>
      <Footer />
    </div>
  );
}
