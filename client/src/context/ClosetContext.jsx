import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createFavoriteOutfit,
  createGarment,
  deleteFavoriteOutfit,
  deleteGarment,
  fetchFavoriteOutfits,
  fetchGarments,
  fetchRandomOutfit,
} from '../api.js';

const ClosetContext = createContext(null);

export function ClosetProvider({ children }) {
  const [garments, setGarments] = useState([]);
  const [garmentsLoading, setGarmentsLoading] = useState(true);
  const [garmentsError, setGarmentsError] = useState(null);
  const [filters, setFilters] = useState({ category: '', color: '', season: '' });

  const [favorites, setFavorites] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);

  const [currentOutfit, setCurrentOutfit] = useState(null);
  const [outfitLoading, setOutfitLoading] = useState(false);
  const [outfitError, setOutfitError] = useState(null);

  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', message }

  const notify = useCallback((type, message) => {
    setNotice({ type, message, key: Date.now() });
  }, []);

  const refreshGarments = useCallback(async (nextFilters = filters) => {
    setGarmentsLoading(true);
    setGarmentsError(null);
    try {
      const data = await fetchGarments(nextFilters);
      setGarments(data);
    } catch (err) {
      setGarmentsError(err.message);
    } finally {
      setGarmentsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.color, filters.season]);

  const refreshFavorites = useCallback(async () => {
    setFavoritesLoading(true);
    try {
      const data = await fetchFavoriteOutfits();
      setFavorites(data);
    } catch (err) {
      notify('error', err.message);
    } finally {
      setFavoritesLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshGarments();
  }, [refreshGarments]);

  useEffect(() => {
    refreshFavorites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addGarment = useCallback(
    async (formData) => {
      const created = await createGarment(formData);
      setGarments((prev) => [created, ...prev]);
      notify('success', `"${created.name}" se agregó a tu armario.`);
      return created;
    },
    [notify]
  );

  const removeGarment = useCallback(
    async (id) => {
      await deleteGarment(id);
      setGarments((prev) => prev.filter((g) => g.id !== id));
      setCurrentOutfit((prev) =>
        prev && [prev.top?.id, prev.bottom?.id, prev.shoes?.id].includes(id) ? null : prev
      );
      notify('success', 'Prenda eliminada.');
    },
    [notify]
  );

  const generateOutfit = useCallback(async () => {
    setOutfitLoading(true);
    setOutfitError(null);
    try {
      const outfit = await fetchRandomOutfit();
      setCurrentOutfit(outfit);
    } catch (err) {
      setOutfitError(err.message);
      setCurrentOutfit(null);
    } finally {
      setOutfitLoading(false);
    }
  }, []);

  const saveCurrentOutfitAsFavorite = useCallback(async () => {
    if (!currentOutfit) return;
    try {
      const favorite = await createFavoriteOutfit({
        topId: currentOutfit.top.id,
        bottomId: currentOutfit.bottom.id,
        shoesId: currentOutfit.shoes.id,
      });
      setFavorites((prev) => [favorite, ...prev]);
      notify('success', 'Outfit guardado en favoritos ❤️');
    } catch (err) {
      notify('error', err.message);
    }
  }, [currentOutfit, notify]);

  const removeFavorite = useCallback(
    async (id) => {
      await deleteFavoriteOutfit(id);
      setFavorites((prev) => prev.filter((f) => f.id !== id));
      notify('success', 'Favorito eliminado.');
    },
    [notify]
  );

  const value = useMemo(
    () => ({
      garments,
      garmentsLoading,
      garmentsError,
      filters,
      setFilters,
      refreshGarments,
      addGarment,
      removeGarment,
      favorites,
      favoritesLoading,
      saveCurrentOutfitAsFavorite,
      removeFavorite,
      currentOutfit,
      outfitLoading,
      outfitError,
      generateOutfit,
      notice,
      notify,
      dismissNotice: () => setNotice(null),
    }),
    [
      garments,
      garmentsLoading,
      garmentsError,
      filters,
      refreshGarments,
      addGarment,
      removeGarment,
      favorites,
      favoritesLoading,
      saveCurrentOutfitAsFavorite,
      removeFavorite,
      currentOutfit,
      outfitLoading,
      outfitError,
      generateOutfit,
      notice,
      notify,
    ]
  );

  return <ClosetContext.Provider value={value}>{children}</ClosetContext.Provider>;
}

export function useCloset() {
  const ctx = useContext(ClosetContext);
  if (!ctx) throw new Error('useCloset debe usarse dentro de <ClosetProvider>');
  return ctx;
}
