import { resolveImageUrl } from '../api.js';
import { CATEGORY_EMOJI, CATEGORY_LABEL } from '../constants.js';

export default function GarmentCard({ garment, onDelete }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="aspect-square w-full overflow-hidden bg-slate-100">
        <img
          src={resolveImageUrl(garment.imageUrl)}
          alt={garment.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(garment.id)}
          aria-label={`Eliminar ${garment.name}`}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-500 opacity-0 shadow transition-opacity hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
        >
          ✕
        </button>
      )}

      <div className="p-3">
        <p className="truncate text-sm font-semibold text-slate-800">{garment.name}</p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5">
            {CATEGORY_EMOJI[garment.category]} {CATEGORY_LABEL[garment.category]}
          </span>
          {garment.color && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 capitalize">
              {garment.color}
            </span>
          )}
          {garment.season && garment.season !== 'todas' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 capitalize">
              {garment.season}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
