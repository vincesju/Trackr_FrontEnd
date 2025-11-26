import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_PLAYLISTS, COLORS } from '../constants/Constants';

const PlaylistsScreen = ({ navigation }) => {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const { userToken, signOut } = useAuth();

  const authConfig = {
    headers: {
      'Authorization': `Bearer ${userToken}`,
    },
  };

  const fetchPlaylists = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_PLAYLISTS, authConfig);
      setPlaylists(response.data);
    } catch (error) {
      console.error("Error fetching playlists:", error.response?.data || error.message);
      if (error.response && error.response.status === 401) {
        Alert.alert("Session Expired", "Please sign in again.");
        signOut();
      } else {
        Alert.alert("Error", "Could not fetch playlists. Check backend connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchPlaylists();
    }, [userToken])
  );

  const handleCreatePlaylist = async () => {
    Alert.prompt(
      "Create New Playlist",
      "Enter playlist name:",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Create",
          onPress: async (name) => {
            if (name && name.trim()) {
              try {
                await axios.post(API_PLAYLISTS, { title: name.trim() }, authConfig);
                Alert.alert("Success", "Playlist created!");
                fetchPlaylists();
              } catch (error) {
                console.error("Error creating playlist:", error);
                Alert.alert("Error", "Could not create playlist.");
              }
            }
          },
        },
      ]
    );
  };

  const handleDeletePlaylist = (id, title) => {
    Alert.alert(
      "Confirm Deletion",
      `Are you sure you want to delete "${title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await axios.delete(`${API_PLAYLISTS}${id}/`, authConfig);
              Alert.alert("Success", `${title} deleted.`);
              fetchPlaylists();
            } catch (error) {
              console.error("Error deleting playlist:", error);
              Alert.alert("Error", "Could not delete playlist.");
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate('PlaylistDetail', { playlist: item })}
    >
      <View style={styles.infoContainer}>
        <Text style={styles.title}>{item.title}</Text>
        {item.description && <Text style={styles.description}>{item.description}</Text>}
        
        <View style={styles.statsContainer}>
          <Text style={styles.stats}>
            Progress: {item.watched_count || 0} / {item.movie_count || 0} watched
          </Text>
        </View>
      </View>

      <View style={styles.actionContainer}>
        <TouchableOpacity
          onPress={() => handleDeletePlaylist(item.id, item.title)}
          style={{ padding: 5 }}
        >
          <Text style={{ fontSize: 20, color: COLORS.DELETE_RED, fontWeight: 'bold' }}>✕</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={signOut} style={{ marginRight: 15 }}>
          <Text style={{ color: COLORS.PRIMARY_ACCENT, fontWeight: 'bold' }}>Sign Out</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, signOut]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.PRIMARY_ACCENT} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={playlists}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <Text style={styles.emptyText}>No playlists yet. Create your first playlist!</Text>
        )}
      />

      <TouchableOpacity 
        style={styles.fab} 
        onPress={handleCreatePlaylist}
      >
        <Text style={{ fontSize: 24, color: COLORS.BACKGROUND_DARK, fontWeight: 'bold' }}>+</Text>
      </TouchableOpacity>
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
  listContent: {
    padding: 10,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.CARD_DARK,
    padding: 15,
    borderRadius: 6,
    marginBottom: 10,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.PRIMARY_ACCENT,
  },
  infoContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT_LIGHT,
    marginBottom: 2,
  },
  description: {
    fontSize: 14,
    color: COLORS.TEXT_MUTED,
    marginBottom: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  stats: {
    fontSize: 14,
    color: COLORS.PRIMARY_ACCENT,
    fontWeight: 'bold',
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
  },
  fab: {
    position: 'absolute',
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    backgroundColor: COLORS.PRIMARY_ACCENT,
    borderRadius: 25,
    elevation: 8,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: COLORS.TEXT_MUTED,
  }
});

export default PlaylistsScreen;