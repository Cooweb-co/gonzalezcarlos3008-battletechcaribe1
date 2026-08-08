import { useContext } from 'react';
import { ClosetContext } from '../context/closetContext.js';

export function useCloset() {
  const ctx = useContext(ClosetContext);
  if (!ctx) throw new Error('useCloset debe usarse dentro de <ClosetProvider>');
  return ctx;
}
