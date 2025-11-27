import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../context/AuthContext';
import { COLORS, STATUS_CHOICES } from '../constants/Constants';
import tmdbService from '../services/tmdbService';
import { apiEndpoints } from '../services/api';

const AddMovieScreen = ({ route, navigation }) => {
  const { playlist } = route.params || {};
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('to_watch');
  const [searching, setSearching] = useState(false);
  const { userToken } = useAuth();

  // auth is handled globally by AuthContext (setAuthToken), so we use apiEndpoints directly

  const searchMovies = async () => {
    if (!searchQuery.trim()) {
      Alert.alert("Error", "Please enter a search term.");
      return;
    }

    setSearching(true);
    try {
      const result = await tmdbService.searchMovies(searchQuery);

      if (result.success) {
        const movies = result.data?.results || [];
        setSearchResults(tmdbService.formatMoviesData(movies));
      } else {
        Alert.alert('Search Error', result.error);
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
      const movieResult = await tmdbService.getOrCreateMovie(tmdbId);

      if (!movieResult.success) {
        Alert.alert('Error', movieResult.error);
        return;
      }

      const movieId = movieResult.data.id;

      // Then add to playlist using central apiEndpoints
      await apiEndpoints.playlists.addMovie(playlist.id, movieId, selectedStatus);

      Alert.alert('Success', `${movieTitle} added to playlist!`);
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
    // item should already be formatted by tmdbService.formatMoviesData
    const movie = item;

    return (
      <TouchableOpacity
        style={styles.resultCard}
        onPress={() => handleAddMovie(movie.id, movie.title)}
      >
        {movie.poster_url ? (
          <Image source={{ uri: movie.poster_url }} style={styles.poster} />
        ) : (
          <View style={[styles.poster, styles.noPoster]}>
            <Text style={styles.noPosterText}>No Image</Text>
          </View>
        )}
        <View style={styles.resultInfo}>
          <Text style={styles.resultTitle}>{movie.title}</Text>
          <Text style={styles.resultYear}>{movie.release_year || 'Unknown year'}</Text>
          {movie.rating && <Text style={styles.rating}>⭐ {movie.rating}</Text>}
          <Text style={styles.resultOverview} numberOfLines={3}>
            {movie.overview || 'No description available.'}
          </Text>
          <Text style={styles.addText}>Tap to add →</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          placeholder="Search movies..."
          placeholderTextColor={COLORS.TEXT_MUTED}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchInput}
          returnKeyType="search"
          onSubmitEditing={searchMovies}
        />
        <TouchableOpacity style={styles.searchButton} onPress={searchMovies}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pickerRow}>
        <Text style={styles.pickerLabel}>Status:</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={selectedStatus}
            onValueChange={(val) => setSelectedStatus(val)}
            style={styles.picker}
            dropdownIconColor={COLORS.TEXT_LIGHT}
          >
            {STATUS_CHOICES.map((s) => (
              <Picker.Item key={s.value} label={s.label} value={s.value} />
            ))}
          </Picker>
        </View>
      </View>

      {searching ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY_ACCENT} />
        </View>
      ) : (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderSearchResult}
          contentContainerStyle={styles.resultsList}
          ListEmptyComponent={() => (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No results yet. Try searching.</Text>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_DARK,
    padding: 12,
  },
  searchBar: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: COLORS.CARD_DARK,
    color: COLORS.TEXT_LIGHT,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  searchButton: {
    marginLeft: 8,
    backgroundColor: COLORS.PRIMARY_ACCENT,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 6,
  },
  searchButtonText: {
    color: COLORS.TEXT_LIGHT,
    fontWeight: '600',
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  pickerLabel: {
    color: COLORS.TEXT_LIGHT,
    marginRight: 8,
  },
  pickerWrapper: {
    flex: 1,
    backgroundColor: COLORS.CARD_DARK,
    borderRadius: 6,
  },
  picker: {
    color: COLORS.TEXT_LIGHT,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultsList: {
    paddingBottom: 24,
  },
  resultCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.CARD_DARK,
    marginBottom: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  poster: {
    width: 100,
    height: 150,
  },
  noPoster: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#444',
  },
  noPosterText: {
    color: COLORS.TEXT_MUTED,
  },
  resultInfo: {
    flex: 1,
    padding: 8,
  },
  resultTitle: {
    color: COLORS.TEXT_LIGHT,
    fontWeight: '700',
  },
  resultYear: {
    color: COLORS.TEXT_MUTED,
    marginVertical: 4,
  },
  rating: {
    color: COLORS.STAR_RATING,
  },
  resultOverview: {
    color: COLORS.TEXT_MUTED,
    marginTop: 6,
  },
  addText: {
    marginTop: 8,
    color: COLORS.PRIMARY_ACCENT,
    fontWeight: '600',
  },
  emptyWrap: {
    marginTop: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.TEXT_MUTED,
  },
});

export default AddMovieScreen;