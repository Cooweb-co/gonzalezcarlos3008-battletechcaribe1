import { useCloset } from '../context/ClosetContext.jsx';
import { CATEGORIES, SEASONS } from '../constants.js';

export default function FilterBar() {
  const { filters, setFilters, garments } = useCloset();

  const colorOptions = Array.from(
    new Set(garments.map((g) => g.color).filter(Boolean))
  ).sort();

  const hasActiveFilters = filters.category || filters.color || filters.season;

  function updateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Filtrar</span>

      <select
        value={filters.category}
        onChange={(e) => updateFilter('category', e.target.value)}
        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        aria-label="Filtrar por categoría"
      >
        <option value="">Categoría</option>
        {CATEGORIES.map((c) => (
          <option key={c.value} value={c.value}>
            {c.emoji} {c.label}
          </option>
        ))}
      </select>

      <select
        value={filters.color}
        onChange={(e) => updateFilter('color', e.target.value)}
        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm capitalize focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        aria-label="Filtrar por color"
      >
        <option value="">Color</option>
        {colorOptions.map((color) => (
          <option key={color} value={color} className="capitalize">
            {color}
          </option>
        ))}
      </select>

      <select
        value={filters.season}
        onChange={(e) => updateFilter('season', e.target.value)}
        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        aria-label="Filtrar por temporada"
      >
        <option value="">Temporada</option>
        {SEASONS.filter((s) => s.value !== 'todas').map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={() => setFilters({ category: '', color: '', season: '' })}
          className="ml-auto text-xs font-medium text-slate-500 hover:text-brand-600"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
