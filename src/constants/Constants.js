export const COLORS = {
  PRIMARY_ACCENT: '#E50914',
  BACKGROUND_DARK: '#141414',
  CARD_DARK: '#2D2D2D',
  TEXT_LIGHT: '#FFFFFF',
  TEXT_MUTED: '#8C8C8C',
  STAR_RATING: '#FFD700',
  DELETE_RED: '#FF4444',
  SUCCESS_GREEN: '#4CAF50',
};

export const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const STATUS_CHOICES = [
  { label: 'To Watch', value: 'to_watch', color: COLORS.TEXT_MUTED },
  { label: 'Watching', value: 'watching', color: COLORS.STAR_RATING },
  { label: 'Watched', value: 'watched', color: COLORS.SUCCESS_GREEN },
];

export const getStatusByValue = (value) => 
  STATUS_CHOICES.find(s => s.value === value) || STATUS_CHOICES[0];

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';