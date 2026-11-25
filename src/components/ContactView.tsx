import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useBoutique } from '../context/BoutiqueContext';

export const ContactView: React.FC = () => {
  const { showToast } = useBoutique();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Private Fitting Appointment');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !message.trim()) {
      setFormError('Please enter your name, a valid email address, and your message.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
    showToast('Your concierge message has been received');
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-8 sm:py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Salon Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#634810]">
              Private Client Conciergerie
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-[#25211E]">
              Visit or Write Our Paris Salon
            </h1>
            <p className="text-sm sm:text-base text-[#4A423C] leading-relaxed">
              Our cordwainer specialists assist with bespoke EU sizing guidance, bridal satin commissions, and private salon fittings at Rue Cambon.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#F2E9DD] border border-[#CFC0AE] space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#634810] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#25211E]">Flagship Salon</p>
                <p className="text-[#4A423C]">24 Rue Cambon, 75001 Paris, France</p>
                <p className="text-xs text-[#4A423C] mt-0.5">
                  Tuesday – Saturday · 10:30 – 19:00 CET
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#634810] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#25211E]">Telephone Concierge</p>
                <p className="text-[#4A423C] tabular-nums">+33 1 42 68 55 90</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#634810] mt-1 shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold text-[#25211E]">Direct Correspondence</p>
                <p className="text-[#4A423C] break-all">concierge@maisonhauteparure.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Concierge Form */}
        <div className="lg:col-span-7 bg-[#F2E9DD] rounded-2xl border border-[#CFC0AE] p-5 sm:p-10">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#634810] mx-auto" />
              <h2 className="font-serif text-2xl text-[#25211E]">
                Correspondence Received, {name}
              </h2>
              <p className="text-sm text-[#4A423C] max-w-md mx-auto break-words">
                A dedicated salon advisor will reply to <strong className="text-[#25211E]">{email}</strong> within one business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#25211E]/25 text-xs font-semibold uppercase tracking-[0.12em] text-[#25211E] cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <h2 className="font-serif text-xl sm:text-2xl text-[#25211E]">
                Request Sizing Guidance or Salon Appointment
              </h2>

              {formError && (
                <p className="text-xs text-[#93000A] bg-[#FFDAD6]/60 border border-[#BA1A1A]/30 rounded-lg px-3.5 py-2.5">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Claire Beaumont"
                    className="w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="claire@domain.com"
                    className="w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                  Inquiry Topic
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
                >
                  <option value="Private Fitting Appointment">Private Fitting Appointment</option>
                  <option value="EU Sizing & Last Consultation">EU Sizing & Last Consultation</option>
                  <option value="Bridal & Evening Commission">Bridal & Evening Commission</option>
                  <option value="Order & Delivery Inquiry">Order & Delivery Inquiry</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#4E4639] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your preferred silhouette, EU size, or preferred appointment date..."
                  className="w-full p-3.5 rounded-lg bg-[#EAE0D3] border border-[#CFC0AE] focus:border-[#C6A15B] focus:outline-none text-base sm:text-sm text-[#25211E]"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-lg bg-[#C6A15B] hover:bg-[#B38E46] text-[#25211E] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Send to Concierge
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
