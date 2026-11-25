import React from 'react';
import { useBoutique } from '../context/BoutiqueContext';

export const Footer: React.FC = () => {
  const { navigate } = useBoutique();

  return (
    <footer className="bg-[#E0D2C0] border-t border-[#CFC0AE] text-[#25211E]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
        {/* Brand Column */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-serif text-xl font-medium text-[#25211E] cursor-pointer text-left"
          >
            Maison Haute Parure
          </button>
          <p className="text-xs text-[#4A423C] leading-relaxed max-w-xs">
            Parisian haute cordwainer boutique devoted exclusively to sculpted high heels and hand-turned ballet flats crafted in small atelier runs.
          </p>
        </div>

        {/* Collections */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#634810]">
            Collections
          </h3>
          <ul className="space-y-1 text-sm text-[#4E4639]">
            <li>
              <button
                type="button"
                onClick={() => navigate('high-heels')}
                className="py-1.5 hover:text-[#25211E] transition-colors cursor-pointer text-left"
              >
                Elegant High Heels
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('ballet-flats')}
                className="py-1.5 hover:text-[#25211E] transition-colors cursor-pointer text-left"
              >
                Artisanal Ballet Flats
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('high-heels')}
                className="py-1.5 hover:text-[#25211E] transition-colors cursor-pointer text-left"
              >
                Evening &amp; Party Silhouettes
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('ballet-flats')}
                className="py-1.5 hover:text-[#25211E] transition-colors cursor-pointer text-left"
              >
                Everyday Suede &amp; Satin
              </button>
            </li>
          </ul>
        </div>

        {/* La Maison */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#634810]">
            La Maison
          </h3>
          <ul className="space-y-1 text-sm text-[#4E4639]">
            <li>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="py-1.5 hover:text-[#25211E] transition-colors cursor-pointer text-left"
              >
                Atelier Heritage
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="py-1.5 hover:text-[#25211E] transition-colors cursor-pointer text-left"
              >
                Private Client Concierge
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="py-1.5 hover:text-[#25211E] transition-colors cursor-pointer text-left"
              >
                White-Glove Delivery
              </button>
            </li>
          </ul>
        </div>

        {/* Paris Salon */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#634810]">
            Paris Salon
          </h3>
          <p className="text-sm text-[#4E4639] leading-relaxed break-words">
            24 Rue Cambon, 75001 Paris
            <br />
            Tuesday – Saturday, 10:30 – 19:00
            <br />
            concierge@maisonhauteparure.com
          </p>
        </div>
      </div>

      <div className="border-t border-[#CFC0AE] pt-5 pb-20 sm:pb-6 px-4 sm:px-6 md:px-10 lg:px-16">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-[#5C544E]">
          <span>© 2026 Maison Haute Parure. All rights reserved.</span>
          <span>Handcrafted in France &amp; Italy · Complimentary EU Size Exchanges</span>
        </div>
      </div>
    </footer>
  );
};
