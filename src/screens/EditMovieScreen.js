import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Alert, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator,
  StatusBar,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { apiEndpoints } from '../services/api';
import { COLORS, STATUS_CHOICES } from '../constants/Constants';

const EditMovieScreen = ({ route, navigation }) => {
  const { playlist, movieItem } = route.params;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  
  // Form state
  const [status, setStatus] = useState(movieItem.status);
  const [personalRating, setPersonalRating] = useState(movieItem.personal_rating || '');
  const [notes, setNotes] = useState(movieItem.notes || '');
  const [watchDate, setWatchDate] = useState(movieItem.watch_date || '');

  useEffect(() => {
    // Initialize form with current values
    setStatus(movieItem.status);
    setPersonalRating(movieItem.personal_rating || '');
    setNotes(movieItem.notes || '');
    setWatchDate(movieItem.watch_date || '');
  }, [movieItem]);

  const handleSave = async () => {
    if (!status) {
      Alert.alert("Error", "Please select a status for the movie.");
      return;
    }

    setSaving(true);
    try {
      // Update movie status and additional details
      await apiEndpoints.playlists.updateMovieStatus(
        playlist.id, 
        movieItem.movie.id, 
        status,
        {
          personal_rating: personalRating,
          notes: notes,
          watch_date: watchDate
        }
      );

      Alert.alert("Success", "Movie updated successfully!");
      navigation.goBack();
    } catch (error) {
      console.error("Error updating movie:", error);
      Alert.alert("Error", "Could not update movie details.");
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = () => {
    Alert.alert(
      "Remove Movie",
      `Remove "${movieItem.movie.title}" from "${playlist.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await apiEndpoints.playlists.removeMovie(playlist.id, movieItem.movie.id);
              Alert.alert("Success", "Movie removed from playlist!");
              navigation.goBack();
            } catch (error) {
              console.error("Error removing movie:", error);
              Alert.alert("Error", "Could not remove movie from playlist.");
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (statusValue) => {
    switch(statusValue) {
      case 'watched': return COLORS.SUCCESS_GREEN;
      case 'watching': return COLORS.STAR_RATING;
      default: return COLORS.TEXT_MUTED;
    }
  };

  const getStatusIcon = (statusValue) => {
    switch(statusValue) {
      case 'watched': return '✓';
      case 'watching': return '▶';
      default: return '○';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0]; // YYYY-MM-DD format
    } catch (error) {
      return dateString;
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Edit Movie',
      headerStyle: {
        backgroundColor: COLORS.BACKGROUND_DARK,
      },
      headerTintColor: COLORS.TEXT_LIGHT,
    });
  }, [navigation]);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={COLORS.BACKGROUND_DARK} />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Movie Header */}
        <View style={styles.movieHeader}>
          <Text style={styles.movieTitle}>{movieItem.movie.title}</Text>
          {movieItem.movie.release_year && (
            <Text style={styles.movieYear}>{movieItem.movie.release_year}</Text>
          )}
        </View>

        {/* Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Status</Text>
          <TouchableOpacity 
            style={styles.statusSelector}
            onPress={() => setStatusModalVisible(true)}
          >
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) + '20' }]}>
              <Text style={[styles.statusBadgeIcon, { color: getStatusColor(status) }]}>
                {getStatusIcon(status)}
              </Text>
              <Text style={[styles.statusBadgeText, { color: getStatusColor(status) }]}>
                {STATUS_CHOICES.find(s => s.value === status)?.label}
              </Text>
            </View>
            <Text style={styles.changeText}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* Personal Rating */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Rating</Text>
          <TextInput
            style={styles.input}
            placeholder="Rate 1-10 (optional)"
            placeholderTextColor={COLORS.TEXT_MUTED}
            value={personalRating}
            onChangeText={setPersonalRating}
            keyboardType="numeric"
            maxLength={3}
          />
          <Text style={styles.inputHelp}>
            Enter a rating from 1 to 10
          </Text>
        </View>

        {/* Watch Date */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Watch Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD (optional)"
            placeholderTextColor={COLORS.TEXT_MUTED}
            value={watchDate}
            onChangeText={setWatchDate}
          />
          <Text style={styles.inputHelp}>
            Date when you watched the movie
          </Text>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add your thoughts, review, or notes... (optional)"
            placeholderTextColor={COLORS.TEXT_MUTED}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity 
            style={[styles.saveButton, saving && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color={COLORS.TEXT_LIGHT} />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.removeButton}
            onPress={handleRemove}
          >
            <Text style={styles.removeButtonText}>Remove from Playlist</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Status Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={statusModalVisible}
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Status</Text>
            <Text style={styles.modalSubtitle}>Update the status for this movie</Text>
            
            {STATUS_CHOICES.map((statusChoice) => (
              <TouchableOpacity
                key={statusChoice.value}
                style={[
                  styles.statusOption,
                  status === statusChoice.value && styles.statusOptionSelected
                ]}
                onPress={() => {
                  setStatus(statusChoice.value);
                  setStatusModalVisible(false);
                }}
              >
                <Text style={[styles.statusOptionIcon, { color: getStatusColor(statusChoice.value) }]}>
                  {getStatusIcon(statusChoice.value)}
                </Text>
                <Text style={styles.statusOptionText}>{statusChoice.label}</Text>
                {status === statusChoice.value && (
                  <Text style={styles.selectedCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity 
              style={styles.modalCancelButton}
              onPress={() => setStatusModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_DARK,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  
  // Movie Header
  movieHeader: {
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 20,
    backgroundColor: COLORS.CARD_DARK,
    borderRadius: 16,
  },
  movieTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT_LIGHT,
    textAlign: 'center',
    marginBottom: 8,
  },
  movieYear: {
    fontSize: 16,
    color: COLORS.TEXT_MUTED,
  },

  // Sections
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT_LIGHT,
    marginBottom: 12,
  },

  // Status Selector
  statusSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.CARD_DARK,
    padding: 16,
    borderRadius: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusBadgeIcon: {
    fontSize: 16,
    marginRight: 8,
    fontWeight: 'bold',
  },
  statusBadgeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  changeText: {
    marginLeft: 'auto',
    color: COLORS.PRIMARY_ACCENT,
    fontSize: 16,
    fontWeight: '600',
  },

  // Inputs
  input: {
    backgroundColor: COLORS.CARD_DARK,
    color: COLORS.TEXT_LIGHT,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.CARD_DARK,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  inputHelp: {
    fontSize: 12,
    color: COLORS.TEXT_MUTED,
    marginTop: 6,
    marginLeft: 4,
  },

  // Actions
  actionsSection: {
    marginTop: 20,
    gap: 12,
  },
  saveButton: {
    backgroundColor: COLORS.PRIMARY_ACCENT,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.TEXT_LIGHT,
    fontSize: 18,
    fontWeight: 'bold',
  },
  removeButton: {
    backgroundColor: COLORS.DELETE_RED + '20',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.DELETE_RED + '40',
  },
  removeButtonText: {
    color: COLORS.DELETE_RED,
    fontSize: 16,
    fontWeight: '600',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.CARD_DARK,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT_LIGHT,
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.TEXT_MUTED,
    textAlign: 'center',
    marginBottom: 20,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND_DARK,
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  statusOptionSelected: {
    borderWidth: 1,
    borderColor: COLORS.PRIMARY_ACCENT,
  },
  statusOptionIcon: {
    fontSize: 18,
    marginRight: 12,
    fontWeight: 'bold',
  },
  statusOptionText: {
    flex: 1,
    fontSize: 16,
    color: COLORS.TEXT_LIGHT,
  },
  selectedCheck: {
    color: COLORS.PRIMARY_ACCENT,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalCancelButton: {
    marginTop: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalCancelText: {
    color: COLORS.TEXT_MUTED,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EditMovieScreen;