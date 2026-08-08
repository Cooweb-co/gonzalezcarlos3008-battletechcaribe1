export const CATEGORIES = [
  { value: 'superior', label: 'Superior', emoji: '👕' },
  { value: 'inferior', label: 'Inferior', emoji: '👖' },
  { value: 'calzado', label: 'Calzado', emoji: '👟' },
];

export const SEASONS = [
  { value: 'todas', label: 'Todas' },
  { value: 'verano', label: 'Verano' },
  { value: 'invierno', label: 'Invierno' },
  { value: 'primavera', label: 'Primavera' },
  { value: 'otono', label: 'Otoño' },
];

export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.label]));
export const CATEGORY_EMOJI = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.emoji]));
