import axios from 'axios';
import { API_BASE_URL } from '../constants/Constants';

// TMDB API service for interacting with your Django backend
class TMDBService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get auth config with token
  getAuthConfig(userToken) {
    return {
      headers: {
        'Authorization': `Bearer ${userToken}`,
        'Content-Type': 'application/json',
      },
    };
  }

  /**
   * Search for movies using TMDB API through your backend
   * @param {string} query - Search query
   * @param {string} userToken - Authentication token
   * @param {number} page - Page number (default: 1)
   * @returns {Promise} - Search results
   */
  async searchMovies(query, userToken, page = 1) {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/tmdb/search/`,
        {
          ...this.getAuthConfig(userToken),
          params: {
            query: query,
            page: page
          }
        }
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('TMDB Search Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Get movie details from TMDB
   * @param {number} tmdbId - TMDB movie ID
   * @param {string} userToken - Authentication token
   * @returns {Promise} - Movie details
   */
  async getMovieDetails(tmdbId, userToken) {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/tmdb/movies/${tmdbId}/`,
        this.getAuthConfig(userToken)
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('TMDB Movie Details Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Get or create movie in local database from TMDB ID
   * @param {number} tmdbId - TMDB movie ID
   * @param {string} userToken - Authentication token
   * @returns {Promise} - Local movie object
   */
  async getOrCreateMovie(tmdbId, userToken) {
    try {
      const response = await axios.post(
        `${this.baseURL}/api/movies/get_or_create/`,
        { tmdb_id: tmdbId },
        this.getAuthConfig(userToken)
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('Get or Create Movie Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Get popular movies from TMDB
   * @param {string} userToken - Authentication token
   * @param {number} page - Page number (default: 1)
   * @returns {Promise} - Popular movies list
   */
  async getPopularMovies(userToken, page = 1) {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/tmdb/popular/`,
        {
          ...this.getAuthConfig(userToken),
          params: { page }
        }
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('Popular Movies Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Get now playing movies from TMDB
   * @param {string} userToken - Authentication token
   * @param {number} page - Page number (default: 1)
   * @returns {Promise} - Now playing movies list
   */
  async getNowPlayingMovies(userToken, page = 1) {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/tmdb/now_playing/`,
        {
          ...this.getAuthConfig(userToken),
          params: { page }
        }
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('Now Playing Movies Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Get trending movies from TMDB
   * @param {string} userToken - Authentication token
   * @param {string} timeWindow - 'day' or 'week' (default: 'week')
   * @returns {Promise} - Trending movies list
   */
  async getTrendingMovies(userToken, timeWindow = 'week') {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/tmdb/trending/`,
        {
          ...this.getAuthConfig(userToken),
          params: { time_window: timeWindow }
        }
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('Trending Movies Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Get movie recommendations
   * @param {number} tmdbId - TMDB movie ID
   * @param {string} userToken - Authentication token
   * @param {number} page - Page number (default: 1)
   * @returns {Promise} - Recommended movies list
   */
  async getMovieRecommendations(tmdbId, userToken, page = 1) {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/tmdb/movies/${tmdbId}/recommendations/`,
        {
          ...this.getAuthConfig(userToken),
          params: { page }
        }
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('Movie Recommendations Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Get movies by genre
   * @param {number} genreId - Genre ID
   * @param {string} userToken - Authentication token
   * @param {number} page - Page number (default: 1)
   * @returns {Promise} - Movies by genre
   */
  async getMoviesByGenre(genreId, userToken, page = 1) {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/tmdb/discover/`,
        {
          ...this.getAuthConfig(userToken),
          params: { 
            with_genres: genreId,
            page: page
          }
        }
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('Movies by Genre Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Get available genres from TMDB
   * @param {string} userToken - Authentication token
   * @returns {Promise} - List of genres
   */
  async getGenres(userToken) {
    try {
      const response = await axios.get(
        `${this.baseURL}/api/tmdb/genres/`,
        this.getAuthConfig(userToken)
      );
      return {
        success: true,
        data: response.data,
        error: null
      };
    } catch (error) {
      console.error('Genres Error:', error);
      return {
        success: false,
        data: null,
        error: this.handleError(error)
      };
    }
  }

  /**
   * Error handler for TMDB API calls
   * @param {Error} error - Axios error object
   * @returns {string} - User-friendly error message
   */
  handleError(error) {
    if (error.response) {
      // Server responded with error status
      switch (error.response.status) {
        case 401:
          return 'Authentication failed. Please login again.';
        case 403:
          return 'Access forbidden.';
        case 404:
          return 'Movie not found.';
        case 429:
          return 'Too many requests. Please try again later.';
        case 500:
          return 'Server error. Please try again later.';
        case 503:
          return 'Service temporarily unavailable.';
        default:
          return error.response.data?.message || 'An unexpected error occurred.';
      }
    } else if (error.request) {
      // Request made but no response received
      return 'Network error. Please check your connection.';
    } else {
      // Something else happened
      return 'An unexpected error occurred.';
    }
  }

  /**
   * Format movie data for consistent display
   * @param {Object} movie - Raw movie data from TMDB
   * @returns {Object} - Formatted movie data
   */
  formatMovieData(movie) {
    return {
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
      overview: movie.overview,
      release_date: movie.release_date,
      vote_average: movie.vote_average,
      vote_count: movie.vote_count,
      genre_ids: movie.genre_ids,
      // Additional formatted fields
      release_year: movie.release_date ? new Date(movie.release_date).getFullYear() : null,
      poster_url: movie.poster_path 
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null,
      backdrop_url: movie.backdrop_path
        ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
        : null,
      rating: movie.vote_average ? (movie.vote_average / 2).toFixed(1) : null, // Convert to 5-star scale
    };
  }

  /**
   * Format multiple movies data
   * @param {Array} movies - Array of raw movie data
   * @returns {Array} - Array of formatted movie data
   */
  formatMoviesData(movies) {
    return movies.map(movie => this.formatMovieData(movie));
  }

  /**
   * Get image URL for different sizes
   * @param {string} path - Image path from TMDB
   * @param {string} size - Image size ('w200', 'w300', 'w400', 'w500', 'w780', 'w1280', 'original')
   * @returns {string} - Complete image URL
   */
  getImageUrl(path, size = 'w500') {
    if (!path) return null;
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }

  /**
   * Get YouTube trailer URL if available
   * @param {Object} movieDetails - Movie details with videos
   * @returns {string} - YouTube URL or null
   */
  getTrailerUrl(movieDetails) {
    if (!movieDetails.videos || !movieDetails.videos.results) return null;
    
    const trailer = movieDetails.videos.results.find(
      video => video.site === 'YouTube' && video.type === 'Trailer'
    );
    
    return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
  }
}

// Create and export a singleton instance
const tmdbService = new TMDBService();
export default tmdbService;