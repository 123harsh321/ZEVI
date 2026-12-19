import { Check } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function Toast() {
  const { toastMessage } = useShop();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2.5 bg-[#111111] text-[#EAE8E3] px-4 py-3 text-xs tracking-[0.06em] shadow-xl border border-[#EAE8E3]/15">
      <Check className="w-3.5 h-3.5 shrink-0" />
      <span>{toastMessage}</span>
    </div>
  );
}
