import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_PLAYLISTS, COLORS, STATUS_CHOICES } from '../constants/Constants';

const PlaylistDetailScreen = ({ route, navigation }) => {
  const { playlist } = route.params;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { userToken } = useAuth();

  const authConfig = {
    headers: {
      'Authorization': `Bearer ${userToken}`,
    },
  };

  const fetchPlaylistItems = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_PLAYLISTS}${playlist.id}/`, authConfig);
      setItems(response.data.items || []);
    } catch (error) {
      console.error("Error fetching playlist items:", error.response?.data || error.message);
      Alert.alert("Error", "Could not fetch playlist items.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchPlaylistItems();
    }, [playlist.id])
  );

  const handleUpdateStatus = async (movieId, newStatus) => {
    try {
      await axios.patch(
        `${API_PLAYLISTS}${playlist.id}/update_item_status/${movieId}/`,
        { status: newStatus },
        authConfig
      );
      Alert.alert("Success", "Status updated!");
      fetchPlaylistItems();
    } catch (error) {
      console.error("Error updating status:", error);
      Alert.alert("Error", "Could not update status.");
    }
  };

  const handleRemoveMovie = (movieId, movieTitle) => {
    Alert.alert(
      "Remove Movie",
      `Remove "${movieTitle}" from playlist?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await axios.delete(`${API_PLAYLISTS}${playlist.id}/remove_movie/${movieId}/`, authConfig);
              Alert.alert("Success", "Movie removed from playlist!");
              fetchPlaylistItems();
            } catch (error) {
              console.error("Error removing movie:", error);
              Alert.alert("Error", "Could not remove movie.");
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'watched': return COLORS.SUCCESS_GREEN;
      case 'watching': return COLORS.STAR_RATING;
      case 'to_watch': return COLORS.TEXT_MUTED;
      default: return COLORS.TEXT_MUTED;
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {item.movie.poster_url && (
        <Image source={{ uri: item.movie.poster_url }} style={styles.poster} />
      )}
      
      <View style={styles.movieInfo}>
        <Text style={styles.title}>{item.movie.title}</Text>
        {item.movie.release_year && (
          <Text style={styles.year}>{item.movie.release_year}</Text>
        )}
        
        <View style={styles.statusContainer}>
          <Text style={[styles.status, { color: getStatusColor(item.status) }]}>
            {STATUS_CHOICES.find(s => s.value === item.status)?.label}
          </Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.statusButton}
            onPress={() => {
              const currentIndex = STATUS_CHOICES.findIndex(s => s.value === item.status);
              const nextIndex = (currentIndex + 1) % STATUS_CHOICES.length;
              handleUpdateStatus(item.movie.id, STATUS_CHOICES[nextIndex].value);
            }}
          >
            <Text style={styles.statusButtonText}>Update Status</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveMovie(item.movie.id, item.movie.title)}
          >
            <Text style={styles.removeButtonText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: playlist.title,
      headerRight: () => (
        <TouchableOpacity 
          onPress={() => navigation.navigate('AddMovie', { playlist })}
          style={{ marginRight: 15 }}
        >
          <Text style={{ color: COLORS.PRIMARY_ACCENT, fontWeight: 'bold' }}>Add Movie</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, playlist]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.PRIMARY_ACCENT} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.playlistTitle}>{playlist.title}</Text>
        {playlist.description && (
          <Text style={styles.playlistDescription}>{playlist.description}</Text>
        )}
        <Text style={styles.progress}>
          Progress: {playlist.watched_count || 0} / {playlist.movie_count || 0} watched
        </Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <Text style={styles.emptyText}>No movies in this playlist. Add some movies!</Text>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_DARK,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND_DARK,
  },
  header: {
    padding: 15,
    backgroundColor: COLORS.CARD_DARK,
    marginBottom: 10,
  },
  playlistTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT_LIGHT,
    marginBottom: 5,
  },
  playlistDescription: {
    fontSize: 14,
    color: COLORS.TEXT_MUTED,
    marginBottom: 5,
  },
  progress: {
    fontSize: 14,
    color: COLORS.PRIMARY_ACCENT,
    fontWeight: '600',
  },
  listContent: {
    padding: 10,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.CARD_DARK,
    padding: 15,
    borderRadius: 6,
    marginBottom: 10,
  },
  poster: {
    width: 60,
    height: 90,
    borderRadius: 4,
    marginRight: 15,
  },
  movieInfo: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_LIGHT,
    marginBottom: 2,
  },
  year: {
    fontSize: 14,
    color: COLORS.TEXT_MUTED,
    marginBottom: 5,
  },
  statusContainer: {
    marginBottom: 10,
  },
  status: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusButton: {
    backgroundColor: COLORS.PRIMARY_ACCENT,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  statusButtonText: {
    color: COLORS.TEXT_LIGHT,
    fontSize: 12,
    fontWeight: 'bold',
  },
  removeButton: {
    backgroundColor: COLORS.DELETE_RED,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  removeButtonText: {
    color: COLORS.TEXT_LIGHT,
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: COLORS.TEXT_MUTED,
  }
});

export default PlaylistDetailScreen;