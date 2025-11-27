import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/Constants';

const PlaceholderScreen = ({ route }) => {
  const name = route?.name || 'Placeholder';
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{name} Screen</Text>
      <Text style={styles.subtitle}>This screen is not implemented yet.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND || '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    color: COLORS.TEXT_PRIMARY || '#000000',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.TEXT_SECONDARY || '#6b7280',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default PlaceholderScreen;
