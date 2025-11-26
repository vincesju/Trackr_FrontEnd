import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Alert, 
  StyleSheet, 
  ScrollView, 
  FlatList, 
  TouchableOpacity, 
  Image,
  ActivityIndicator 
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../context/AuthContext';
import { API_PLAYLISTS, COLORS, STATUS_CHOICES } from '../constants/Constants';
import tmdbService from '../services/tmdbService';

const AddMovieScreen = ({ route, navigation }) => {
  const { playlist } = route.params;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('to_watch');
  const [searching, setSearching] = useState(false);
  const { userToken } = useAuth();

  const authConfig = {
    headers: {
      'Authorization': `Bearer ${userToken}`,
    },
  };

  const searchMovies = async () => {
    if (!searchQuery.trim()) {
      Alert.alert("Error", "Please enter a search term.");
      return;
    }

    setSearching(true);
    try {
      const result = await tmdbService.searchMovies(searchQuery, userToken);
      
      if (result.success) {
        setSearchResults(result.data.results || []);
      } else {
        Alert.alert("Search Error", result.error);
      }
    } catch (error) {
      console.error("Search error:", error);
      Alert.alert("Error", "Could not search for movies.");
    } finally {
      setSearching(false);
    }
  };

  const handleAddMovie = async (tmdbId, movieTitle) => {
    try {
      // Get or create the movie from TMDB
      const movieResult = await tmdbService.getOrCreateMovie(tmdbId, userToken);
      
      if (!movieResult.success) {
        Alert.alert("Error", movieResult.error);
        return;
      }

      const movieId = movieResult.data.id;

      // Then add to playlist
      await axios.post(
        `${API_PLAYLISTS}${playlist.id}/add_movie/`,
        { 
          movie_id: movieId,
          status: selectedStatus
        },
        authConfig
      );

      Alert.alert("Success", `${movieTitle} added to playlist!`);
      navigation.goBack();
    } catch (error) {
      console.error("Error adding movie:", error);
      if (error.response?.status === 400) {
        Alert.alert("Error", "Movie is already in this playlist.");
      } else {
        Alert.alert("Error", "Could not add movie to playlist.");
      }
    }
  };

  const renderSearchResult = ({ item }) => {
    const formattedMovie = tmdbService.formatMovieData(item);
    
    return (
      <TouchableOpacity 
        style={styles.resultCard}
        onPress={() => handleAddMovie(item.id, item.title)}
      >
        {formattedMovie.poster_url ? (
          <Image 
            source={{ uri: formattedMovie.poster_url }}
            style={styles.poster}
          />
        ) : (
          <View style={[styles.poster, styles.noPoster]}>
            <Text style={styles.noPosterText}>No Image</Text>
          </View>
        )}
        <View style={styles.resultInfo}>
          <Text style={styles.resultTitle}>{formattedMovie.title}</Text>
          <Text style={styles.resultYear}>
            {formattedMovie.release_year || 'Unknown year'}
          </Text>
          {formattedMovie.rating && (
            <Text style={styles.rating}>⭐ {formattedMovie.rating}/5</Text>
          )}
          <Text style={styles.resultOverview} numberOfLines={3}>
            {formattedMovie.overview || 'No description available.'}
          </Text>
          <Text style={styles.addText}>Tap to add →</Text>
        </View>
      </TouchableOpacity>
    );
  };

  // ... rest of the component remains the same
};

// ... styles remain the same

export default AddMovieScreen;