const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/** Convierte una URL de imagen relativa (/uploads/..) en una URL absoluta al backend. */
export function resolveImageUrl(imageUrl) {
  if (!imageUrl) return '';
  return imageUrl.startsWith('http') ? imageUrl : `${API_URL}${imageUrl}`;
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      // Evita la página de advertencia interstitial que ngrok sirve en
      // dominios *.ngrok-free.app cuando no hay este header presente.
      'ngrok-skip-browser-warning': 'true',
      ...options.headers,
    },
  });
  if (res.status === 204) return null;

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new Error(body?.error || `Error ${res.status} al conectar con el servidor.`);
  }
  return body;
}

export function fetchGarments(filters = {}) {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value)
  ).toString();
  return request(`/api/garments${params ? `?${params}` : ''}`);
}

export function createGarment(formData) {
  return request('/api/garments', { method: 'POST', body: formData });
}

export function deleteGarment(id) {
  return request(`/api/garments/${id}`, { method: 'DELETE' });
}

export function fetchRandomOutfit() {
  return request('/api/outfits/random');
}

export function fetchFavoriteOutfits() {
  return request('/api/outfits/favorites');
}

export function createFavoriteOutfit({ topId, bottomId, shoesId }) {
  return request('/api/outfits/favorites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topId, bottomId, shoesId }),
  });
}

export function deleteFavoriteOutfit(id) {
  return request(`/api/outfits/favorites/${id}`, { method: 'DELETE' });
}
