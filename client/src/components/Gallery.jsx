import { useCloset } from '../context/ClosetContext.jsx';
import FilterBar from './FilterBar.jsx';
import GarmentCard from './GarmentCard.jsx';

function GallerySkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="aspect-square animate-pulse rounded-2xl bg-slate-200" />
      ))}
    </div>
  );
}

export default function Gallery() {
  const { garments, garmentsLoading, garmentsError, removeGarment } = useCloset();

  return (
    <div className="grid gap-4">
      <FilterBar />

      {garmentsLoading && <GallerySkeleton />}

      {!garmentsLoading && garmentsError && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          No pudimos cargar tu armario: {garmentsError}
        </p>
      )}

      {!garmentsLoading && !garmentsError && garments.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          <p className="text-3xl">🧥</p>
          <p className="mt-2 font-medium">Aún no tienes prendas registradas.</p>
          <p className="text-sm">Sube tu primera prenda arriba para empezar a combinar outfits.</p>
        </div>
      )}

      {!garmentsLoading && !garmentsError && garments.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {garments.map((garment) => (
            <GarmentCard key={garment.id} garment={garment} onDelete={removeGarment} />
          ))}
        </div>
      )}
    </div>
  );
}
