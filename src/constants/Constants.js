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

// Update with your actual backend URL
export const API_BASE_URL = 'https://your-cinestack-backend.onrender.com';
export const API_TOKEN_OBTAIN = `${API_BASE_URL}/api/token/`;
export const API_REGISTER = `${API_BASE_URL}/api/register/`; // ADD THIS LINE
export const API_PLAYLISTS = `${API_BASE_URL}/api/playlists/`;
export const API_MOVIES = `${API_BASE_URL}/api/movies/`;
export const API_PLAYLIST_ITEMS = `${API_BASE_URL}/api/playlist-items/`;

export const STATUS_CHOICES = [
  { label: 'To Watch', value: 'to_watch' },
  { label: 'Watching', value: 'watching' },
  { label: 'Watched', value: 'watched' },
];