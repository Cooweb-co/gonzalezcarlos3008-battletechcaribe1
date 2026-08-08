import { useCloset } from '../context/ClosetContext.jsx';
import OutfitSlot from './OutfitSlot.jsx';

export default function FavoritesList() {
  const { favorites, favoritesLoading, removeFavorite } = useCloset();

  if (favoritesLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-48 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
        <p className="text-3xl">💔</p>
        <p className="mt-2 font-medium">Todavía no tienes outfits favoritos.</p>
        <p className="text-sm">Genera una combinación y guárdala para verla aquí.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {favorites.map((fav) => (
        <div key={fav.id} className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <button
            type="button"
            onClick={() => removeFavorite(fav.id)}
            aria-label="Quitar de favoritos"
            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-400 shadow transition-colors hover:bg-red-50 hover:text-red-600"
          >
            ✕
          </button>
          <div className="grid grid-cols-3 gap-2">
            <OutfitSlot category="superior" garment={fav.top} />
            <OutfitSlot category="inferior" garment={fav.bottom} />
            <OutfitSlot category="calzado" garment={fav.shoes} />
          </div>
        </div>
      ))}
    </div>
  );
}
