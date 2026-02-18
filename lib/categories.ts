export const CATEGORIES = [
  'Klussen',
  'Werk',
  'Taken in huis',
  'Slaap',
  'Pauze',
  'Onderzoek/Kopen Klussen',
] as const;

export type Category = typeof CATEGORIES[number];

export const CATEGORY_COLORS: Record<string, {
  bg: string;
  bgActive: string;
  text: string;
  border: string;
  bar: string;
  light: string;
}> = {
  'Klussen': {
    bg: 'bg-amber-100',
    bgActive: 'bg-amber-500',
    text: 'text-amber-700',
    border: 'border-amber-400',
    bar: 'bg-amber-500',
    light: 'bg-amber-200',
  },
  'Werk': {
    bg: 'bg-blue-100',
    bgActive: 'bg-blue-500',
    text: 'text-blue-700',
    border: 'border-blue-400',
    bar: 'bg-blue-500',
    light: 'bg-blue-200',
  },
  'Taken in huis': {
    bg: 'bg-green-100',
    bgActive: 'bg-green-500',
    text: 'text-green-700',
    border: 'border-green-400',
    bar: 'bg-green-500',
    light: 'bg-green-200',
  },
  'Slaap': {
    bg: 'bg-indigo-100',
    bgActive: 'bg-indigo-500',
    text: 'text-indigo-700',
    border: 'border-indigo-400',
    bar: 'bg-indigo-500',
    light: 'bg-indigo-200',
  },
  'Pauze': {
    bg: 'bg-gray-100',
    bgActive: 'bg-gray-500',
    text: 'text-gray-700',
    border: 'border-gray-400',
    bar: 'bg-gray-500',
    light: 'bg-gray-200',
  },
  'Onderzoek/Kopen Klussen': {
    bg: 'bg-yellow-100',
    bgActive: 'bg-yellow-400',
    text: 'text-yellow-700',
    border: 'border-yellow-400',
    bar: 'bg-yellow-400',
    light: 'bg-yellow-200',
  },
};

export const CATEGORY_EMOJI: Record<string, string> = {
  'Klussen': '🔨',
  'Werk': '💼',
  'Taken in huis': '🏠',
  'Slaap': '😴',
  'Pauze': '☕',
  'Onderzoek/Kopen Klussen': '🔍',
};

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}u ${String(m).padStart(2, '0')}m`;
  }
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function formatDurationShort(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) {
    return `${h}u ${String(m).padStart(2, '0')}m`;
  }
  return `${m}m`;
}
