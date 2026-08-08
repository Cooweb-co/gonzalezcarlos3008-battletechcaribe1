import { useCloset } from '../context/ClosetContext.jsx';
import OutfitSlot from './OutfitSlot.jsx';

export default function OutfitGenerator() {
  const { currentOutfit, outfitLoading, outfitError, generateOutfit, saveCurrentOutfitAsFavorite } =
    useCloset();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-base font-semibold text-slate-800">Generador de outfits</h2>
        <p className="max-w-md text-sm text-slate-500">
          Combina al azar una prenda superior, una inferior y un calzado de tu armario.
        </p>
      </div>

      <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
        <OutfitSlot category="superior" garment={currentOutfit?.top} size="lg" />
        <OutfitSlot category="inferior" garment={currentOutfit?.bottom} size="lg" />
        <OutfitSlot category="calzado" garment={currentOutfit?.shoes} size="lg" />
      </div>

      {currentOutfit && (
        <div className="mx-auto mt-2 grid max-w-md grid-cols-3 gap-3 text-center text-xs text-slate-500">
          <p className="truncate">{currentOutfit.top.name}</p>
          <p className="truncate">{currentOutfit.bottom.name}</p>
          <p className="truncate">{currentOutfit.shoes.name}</p>
        </div>
      )}

      {outfitError && (
        <p className="mx-auto mt-4 max-w-md rounded-lg border border-amber-200 bg-amber-50 p-3 text-center text-sm text-amber-700">
          {outfitError}
        </p>
      )}

      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={generateOutfit}
          disabled={outfitLoading}
          className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {outfitLoading ? 'Combinando…' : currentOutfit ? '🎲 Generar otro outfit' : '🎲 Generar outfit'}
        </button>

        {currentOutfit && (
          <button
            type="button"
            onClick={saveCurrentOutfitAsFavorite}
            className="rounded-lg border border-brand-200 bg-brand-50 px-5 py-2.5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
          >
            ❤️ Guardar como favorito
          </button>
        )}
      </div>
    </div>
  );
}
