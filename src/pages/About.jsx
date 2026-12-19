import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <main className="pt-28 pb-24 px-4 sm:px-8 bg-[#EAE8E3] min-h-screen">
      <div className="max-w-[1100px] mx-auto space-y-16">
        <section className="pb-12 border-b border-[#111111]/12 space-y-5">
          <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#6B6963]">
            ABOUT ZEVI STUDIO
          </span>
          <h1 className="font-[var(--font-display)] text-4xl sm:text-6xl font-bold tracking-tight leading-[1.02]">
            ENGINEERED FIT.
            <br />
            EVERYDAY STATEMENT.
          </h1>
          <p className="text-sm sm:text-base text-[#5C5B57] max-w-2xl leading-relaxed">
            Founded with a singular obsession—creating architectural everyday uniforms that hold their form—ZEVI produces small-batch garments using custom-milled 260 to 480 GSM organic cottons, Japanese-inspired twills, and matte technical hardware.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-[#F2F0EC] border border-[#111111]/10 space-y-2">
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963]">
              01 / FABRICATION
            </span>
            <h3 className="font-[var(--font-display)] text-lg font-bold">
              280–480 GSM Weight
            </h3>
            <p className="text-xs text-[#5C5B57] leading-relaxed">
              Every jersey and loopback French terry is enzyme-washed and pre-shrunk for a dry, structured drape with zero collar sag.
            </p>
          </div>
          <div className="p-6 bg-[#F2F0EC] border border-[#111111]/10 space-y-2">
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963]">
              02 / PROPORTIONS
            </span>
            <h3 className="font-[var(--font-display)] text-lg font-bold">
              Dropped &amp; Boxy Cuts
            </h3>
            <p className="text-xs text-[#5C5B57] leading-relaxed">
              Patterned for effortless layering across seasons—cropped hems, wide sleeves, and articulated trouser pleats.
            </p>
          </div>
          <div className="p-6 bg-[#F2F0EC] border border-[#111111]/10 space-y-2">
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6963]">
              03 / SMALL BATCH
            </span>
            <h3 className="font-[var(--font-display)] text-lg font-bold">
              Zero Overproduction
            </h3>
            <p className="text-xs text-[#5C5B57] leading-relaxed">
              Each ZEVI drop is numbered and produced in limited runs in India to minimize textile waste.
            </p>
          </div>
        </section>

        <section id="shipping" className="pt-4 space-y-6 border-t border-[#111111]/12">
          <h2 className="font-[var(--font-display)] text-2xl font-bold">
            SHIPPING &amp; RETURNS POLICY
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-[#5C5B57] leading-relaxed">
            <div className="space-y-2">
              <h4 className="font-semibold text-[#111111] uppercase tracking-[0.14em]">
                Shipping Across India
              </h4>
              <p>
                Orders are dispatched within 24 business hours from our Mumbai studio. Prepaid orders above ₹2,999 qualify for complimentary express delivery (2–4 business days). Standard shipping is ₹149.
              </p>
            </div>
            <div id="returns" className="space-y-2">
              <h4 className="font-semibold text-[#111111] uppercase tracking-[0.14em]">
                7-Day Easy Exchanges &amp; Returns
              </h4>
              <p>
                Need a different size? Request a complimentary reverse pickup within 7 days of delivery. Items must be unworn, unwashed, with original ZEVI tags intact.
              </p>
            </div>
          </div>
        </section>

        <section id="faq" className="pt-8 border-t border-[#111111]/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="font-[var(--font-display)] text-xl font-bold">
              NEED STYLING OR ORDER ASSISTANCE?
            </h3>
            <p className="text-xs text-[#5C5B57] mt-1">
              Reach our studio concierge at concierge@zevi.studio (Mon–Sat, 10 AM – 7 PM IST).
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#111111] text-[#EAE8E3] text-[11px] font-semibold tracking-[0.2em] uppercase"
          >
            EXPLORE DROP 04 <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      </div>
    </main>
  );
}
