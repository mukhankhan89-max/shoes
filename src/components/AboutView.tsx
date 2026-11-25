import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';
import { IMAGES } from '../data/products';

export const AboutView: React.FC = () => {
  const { navigate } = useBoutique();

  const pillars = [
    {
      num: '01',
      title: 'Archival Parisian Lasts',
      body: 'Each heel pitch and ballet vamp is sculpted around balanced anatomical lasts developed in Paris, shifting weight subtly toward the midfoot so 105mm stilettos feel composed all evening.',
    },
    {
      num: '02',
      title: 'Como Silk & Plongé Lambskin',
      body: 'We source heavyweight duchess satin from family-run mills in Como and aniline-dyed French lambskin that molds gently to the wearer’s foot without stretching out of line.',
    },
    {
      num: '03',
      title: 'Small-Batch Hand Finishing',
      body: 'Every sole is hand-buffed, edge-painted, and fitted with concealed memory-cushion arch pads in workshops across Dordogne, Tuscany, and Milan.',
    },
  ];

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-8 sm:py-12 md:py-16 space-y-12 sm:space-y-16">
      {/* Header + Atelier Image */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#634810]">
            La Maison · Est. Rue Cambon
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#25211E] leading-tight">
            Devoted Exclusively to Two Timeless Forms
          </h1>
          <p className="text-sm sm:text-base text-[#4A423C] leading-relaxed">
            Maison Haute Parure was founded on a singular conviction: a woman’s footwear wardrobe needs no noisy seasonal excess—only impeccably balanced High Heels and whisper-soft Ballet Flats crafted to heirloom standards.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('high-heels')}
              className="min-h-[46px] px-6 py-3 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span>Explore High Heels</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('ballet-flats')}
              className="min-h-[46px] px-6 py-3 rounded-lg border border-[#25211E]/25 hover:border-[#25211E] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer transition-colors"
            >
              Explore Ballet Flats
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#CFC0AE] bg-[#E0D2C0] aspect-[4/3]">
          <img
            src={IMAGES.atelier}
            alt="Master cordwainer crafting satin footwear inside our Paris atelier"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Three Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {pillars.map((p) => (
          <article
            key={p.num}
            className="p-6 sm:p-7 rounded-xl bg-[#F2E9DD] border border-[#CFC0AE] space-y-3"
          >
            <span className="font-serif text-2xl text-[#634810]">{p.num}.</span>
            <h2 className="font-serif text-xl text-[#25211E]">{p.title}</h2>
            <p className="text-sm text-[#4A423C] leading-relaxed">{p.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
};
