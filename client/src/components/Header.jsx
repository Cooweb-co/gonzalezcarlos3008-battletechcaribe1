const TABS = [
  { id: 'armario', label: 'Mi armario', emoji: '🧺' },
  { id: 'outfit', label: 'Generador', emoji: '✨' },
  { id: 'favoritos', label: 'Favoritos', emoji: '❤️' },
];

export default function Header({ activeTab, onTabChange }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden="true">
            👗
          </span>
          <div>
            <h1 className="text-lg font-bold leading-tight text-slate-900">Closet Matcher</h1>
            <p className="text-xs text-slate-500">Tu estilista digital</p>
          </div>
        </div>

        <nav className="flex gap-1 rounded-xl bg-slate-100 p-1" aria-label="Secciones">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-brand-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span aria-hidden="true">{tab.emoji}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
