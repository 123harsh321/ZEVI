import { useState } from 'react';
import { Ruler, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const SIZE_CHART_IN = [
  { size: 'S', chest: '42.0', length: '27.5', shoulder: '20.5', sleeve: '8.5' },
  { size: 'M', chest: '44.0', length: '28.5', shoulder: '21.5', sleeve: '9.0' },
  { size: 'L', chest: '46.0', length: '29.5', shoulder: '22.5', sleeve: '9.5' },
  { size: 'XL', chest: '48.0', length: '30.5', shoulder: '23.5', sleeve: '10.0' },
  { size: 'XXL', chest: '50.0', length: '31.5', shoulder: '24.5', sleeve: '10.5' },
];

const toCm = (inches) => (parseFloat(inches) * 2.54).toFixed(1);

export default function SizeGuideModal() {
  const { isSizeGuideOpen, setIsSizeGuideOpen } = useShop();
  const [unit, setUnit] = useState('in');

  if (!isSizeGuideOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#111111]/60 backdrop-blur-[2px]"
        onClick={() => setIsSizeGuideOpen(false)}
      />

      <div className="relative z-10 w-full max-w-xl bg-[#EAE8E3] text-[#111111] border border-[#111111]/15 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-[#111111]/12">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-4 h-4" />
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase">
              ZEVI ARCHITECTURAL SIZE GUIDE
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsSizeGuideOpen(false)}
            className="p-1 hover:opacity-60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#6B6963]">
              All ZEVI tops are cut in an intentional boxy, dropped-shoulder silhouette. Take your true size for the intended drape, or size down for a closer fit.
            </p>
            <div className="inline-flex border border-[#111111]/25">
              <button
                type="button"
                onClick={() => setUnit('in')}
                className={`px-3 py-1 text-[10px] font-semibold tracking-[0.15em] uppercase cursor-pointer ${
                  unit === 'in' ? 'bg-[#111111] text-[#EAE8E3]' : 'text-[#111111]'
                }`}
              >
                INCHES
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-3 py-1 text-[10px] font-semibold tracking-[0.15em] uppercase cursor-pointer ${
                  unit === 'cm' ? 'bg-[#111111] text-[#EAE8E3]' : 'text-[#111111]'
                }`}
              >
                CM
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#111111] text-[10px] tracking-[0.16em] uppercase text-[#6B6963]">
                  <th className="py-2.5 pr-4">Size</th>
                  <th className="py-2.5 px-4">Chest</th>
                  <th className="py-2.5 px-4">Length</th>
                  <th className="py-2.5 px-4">Shoulder</th>
                  <th className="py-2.5 pl-4">Sleeve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111111]/10">
                {SIZE_CHART_IN.map((row) => (
                  <tr key={row.size}>
                    <td className="py-3 pr-4 font-semibold">{row.size}</td>
                    <td className="py-3 px-4">
                      {unit === 'in' ? `${row.chest}"` : `${toCm(row.chest)} cm`}
                    </td>
                    <td className="py-3 px-4">
                      {unit === 'in' ? `${row.length}"` : `${toCm(row.length)} cm`}
                    </td>
                    <td className="py-3 px-4">
                      {unit === 'in' ? `${row.shoulder}"` : `${toCm(row.shoulder)} cm`}
                    </td>
                    <td className="py-3 pl-4">
                      {unit === 'in' ? `${row.sleeve}"` : `${toCm(row.sleeve)} cm`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-[#6B6963]">
            Model is 6&apos;1&quot; (185 cm), chest 38&quot;, wearing size <span className="font-semibold text-[#111111]">L</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
