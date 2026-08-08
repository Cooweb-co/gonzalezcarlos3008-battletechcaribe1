import { useEffect, useRef, useState } from 'react';
import { useCloset } from '../context/ClosetContext.jsx';
import { CATEGORIES, SEASONS } from '../constants.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const initialForm = { name: '', category: '', color: '', season: 'todas' };

export default function UploadForm() {
  const { addGarment, notify } = useCloset();
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFileChange(event) {
    const selected = event.target.files?.[0] ?? null;
    if (selected && !ACCEPTED_TYPES.includes(selected.type)) {
      setFormError('Formato no soportado. Usa JPG, PNG, WEBP o GIF.');
      setFile(null);
      return;
    }
    if (selected && selected.size > MAX_FILE_SIZE) {
      setFormError('La imagen supera el tamaño máximo de 5MB.');
      setFile(null);
      return;
    }
    setFormError(null);
    setFile(selected);
  }

  function resetForm() {
    setForm(initialForm);
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);

    if (!file) {
      setFormError('Adjunta una imagen de la prenda.');
      return;
    }
    if (!form.category) {
      setFormError('Selecciona una categoría.');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('name', form.name);
    formData.append('category', form.category);
    formData.append('color', form.color);
    formData.append('season', form.season);

    setSubmitting(true);
    try {
      await addGarment(formData);
      resetForm();
    } catch (err) {
      setFormError(err.message);
      notify('error', err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >
      <h2 className="mb-4 text-base font-semibold text-slate-800">Agregar prenda</h2>

      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <label className="group relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center text-slate-400 transition-colors hover:border-brand-400 hover:text-brand-500">
          {previewUrl ? (
            <img src={previewUrl} alt="Vista previa" className="h-full w-full rounded-xl object-cover" />
          ) : (
            <>
              <span className="text-2xl" aria-hidden="true">
                📷
              </span>
              <span className="px-2 text-xs font-medium">Subir imagen</span>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            onChange={handleFileChange}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>

        <div className="grid gap-3">
          <div>
            <label htmlFor="garment-name" className="mb-1 block text-xs font-medium text-slate-600">
              Nombre
            </label>
            <input
              id="garment-name"
              type="text"
              maxLength={80}
              placeholder="Ej. Camisa a rayas"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="garment-category" className="mb-1 block text-xs font-medium text-slate-600">
                Categoría *
              </label>
              <select
                id="garment-category"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                <option value="">Selecciona…</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.emoji} {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="garment-color" className="mb-1 block text-xs font-medium text-slate-600">
                Color
              </label>
              <input
                id="garment-color"
                type="text"
                maxLength={40}
                placeholder="Ej. azul"
                value={form.color}
                onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="garment-season" className="mb-1 block text-xs font-medium text-slate-600">
              Temporada
            </label>
            <select
              id="garment-season"
              value={form.season}
              onChange={(e) => setForm((f) => ({ ...f, season: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {SEASONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {formError && <p className="mt-3 text-sm font-medium text-red-600">{formError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? 'Guardando…' : 'Agregar al armario'}
      </button>
    </form>
  );
}
