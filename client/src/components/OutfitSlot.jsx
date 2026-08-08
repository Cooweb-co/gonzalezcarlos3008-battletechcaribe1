import { resolveImageUrl } from '../api.js';
import { CATEGORY_EMOJI } from '../constants.js';

export default function OutfitSlot({ category, garment, size = 'md' }) {
  const dimension = size === 'lg' ? 'aspect-square' : 'aspect-[4/5]';

  if (!garment) {
    return (
      <div className={`${dimension} flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400`}>
        <span className="text-xl" aria-hidden="true">
          {CATEGORY_EMOJI[category]}
        </span>
        <span className="text-xs">Sin prenda</span>
      </div>
    );
  }

  return (
    <div className={`${dimension} overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm`}>
      <img
        src={resolveImageUrl(garment.imageUrl)}
        alt={garment.name}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
