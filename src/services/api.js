import axios from 'axios';
import { API_BASE_URL } from '../constants/Constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Token ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

export const getAuthToken = () => authToken;

api.interceptors.request.use(
  (config) => {
    if (__DEV__) {
      console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      console.log(`📥 API Response: ${response.status} ${response.config.url}`, response.data);
    }
    return response;
  },
  (error) => {
    console.error('🔥 API Error Details:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          console.warn('🔐 Unauthorized - Invalid credentials');
          break;
        case 403:
          console.warn('🚫 Forbidden - Access denied');
          break;
        case 404:
          console.warn('🔍 Not Found:', error.config.url);
          break;
        case 500:
          console.error('💥 Server Error:', data);
          break;
        default:
          console.error(`❌ API Error ${status}:`, data);
      }
    } else if (error.request) {
      console.error('📡 Network Error - No response received');
    }
    
    return Promise.reject(error);
  }
);

export const apiEndpoints = {
  auth: {
    login: (username, password) => 
      api.post('/token/', { username, password }),
    
    register: (username, email, password) => 
      api.post('/register/', { username, email, password }),
  },

  playlists: {
    getAll: () => api.get('/playlists/'),
    
    getById: (id) => api.get(`/playlists/${id}/`),
    
    create: (title, description = '') => 
      api.post('/playlists/', { title, description }),
    
    update: (id, data) => 
      api.patch(`/playlists/${id}/`, data),
    
    delete: (id) => api.delete(`/playlists/${id}/`),
    
    addMovie: (playlistId, movieId, status = 'to_watch') => 
      api.post(`/playlists/${playlistId}/add_movie/`, { 
        movie_id: movieId, 
        status 
      }),
    
    removeMovie: (playlistId, movieId) => 
      api.delete(`/playlists/${playlistId}/remove_movie/${movieId}/`),
    
    updateMovieStatus: (playlistId, movieId, status) => 
      api.patch(`/playlists/${playlistId}/update_item_status/${movieId}/`, { 
        status 
      }),
  },

  movies: {
    getAll: () => api.get('/movies/'),
    
    getById: (id) => api.get(`/movies/${id}/`),
    
    create: (movieData) => api.post('/movies/', movieData),
    
    update: (id, movieData) => api.patch(`/movies/${id}/`, movieData),
    
    delete: (id) => api.delete(`/movies/${id}/`),
    
    getOrCreate: (tmdbId) => 
      api.post('/movies/get_or_create/', { tmdb_id: tmdbId }),
  },

  tmdb: {
    search: (query, page = 1) => 
      api.get('/tmdb/search/', { params: { query, page } }),
    
    getMovieDetails: (tmdbId) => 
      api.get(`/tmdb/movies/${tmdbId}/`),
  },
};

export default api;