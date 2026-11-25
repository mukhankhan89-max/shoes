/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AboutView } from './components/AboutView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { CollectionCatalog } from './components/CollectionCatalog';
import { ConciergeChatbot } from './components/ConciergeChatbot';
import { ContactView } from './components/ContactView';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { ProductDetailView } from './components/ProductDetailView';
import { SearchModal } from './components/SearchModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { BoutiqueProvider, useBoutique } from './context/BoutiqueContext';

const BoutiqueShell: React.FC = () => {
  const { route, toastMessage } = useBoutique();

  return (
    <div className="min-h-screen flex flex-col bg-[#EADFD2] text-[#25211E] overflow-x-clip">
      <Navbar />

      <main className="flex-1 min-w-0">
        {route === 'home' && <HomeView />}
        {route === 'high-heels' && <CollectionCatalog category="high-heels" />}
        {route === 'ballet-flats' && <CollectionCatalog category="ballet-flats" />}
        {route === 'product' && <ProductDetailView />}
        {route === 'checkout' && <CheckoutView />}
        {route === 'about' && <AboutView />}
        {route === 'contact' && <ContactView />}
      </main>

      <Footer />

      {/* Interactive Drawers, Search Overlay & AI Concierge */}
      <CartDrawer />
      <WishlistDrawer />
      <SearchModal />
      <ConciergeChatbot />

      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#25211E] text-[#FAF6F0] text-xs font-medium tracking-wide shadow-[0_16px_36px_-8px_rgba(37,33,30,0.3)] border border-[#C6A15B]/40 whitespace-nowrap max-w-[90vw] truncate"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <BoutiqueProvider>
      <BoutiqueShell />
    </BoutiqueProvider>
  );
}
