import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { getBearing } from '../services/geoMath';

const { width } = Dimensions.get('window');
const RADAR_SIZE = width * 0.4; // Small circle at the bottom

export const DiscoveryRadar = ({ userCoords, heading, landmarks }: any) => {
  return (
    <View style={styles.radarContainer}>
      <View style={styles.circle}>
        {/* The "Scanner" line pointing forward */}
        <View style={styles.scannerLine} />

        {/* Render dots for each landmark */}
        {landmarks.map((mark: any) => {
          const bearing = getBearing(
            userCoords.latitude,
            userCoords.longitude,
            mark.coords.latitude,
            mark.coords.longitude
          );

          // Relative angle: How far is the landmark from where I'm pointing?
          const relativeAngle = (bearing - heading + 360) % 360;
          
          // "Light up" if we are pointing within 20 degrees of it
          const isActive = Math.abs(relativeAngle) < 20 || Math.abs(relativeAngle - 360) < 20;

          // Convert polar to XY coordinates for the radar display
          const radius = (RADAR_SIZE / 2) - 10;
          const x = radius * Math.sin((relativeAngle * Math.PI) / 180);
          const y = -radius * Math.cos((relativeAngle * Math.PI) / 180);

          return (
            <View
              key={mark.id}
              style={[
                styles.dot,
                { transform: [{ translateX: x }, { translateY: y }] },
                isActive ? styles.dotActive : styles.dotInactive
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  radarContainer: {
    position: 'absolute',
    bottom: 120, // Sit above the scan button
    alignSelf: 'center',
  },
  circle: {
    width: RADAR_SIZE,
    height: RADAR_SIZE,
    borderRadius: RADAR_SIZE / 2,
    backgroundColor: 'rgba(22, 101, 52, 0.2)', // Very translucent green
    borderWidth: 2,
    borderColor: 'rgba(74, 222, 128, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerLine: {
    position: 'absolute',
    width: 2,
    height: RADAR_SIZE / 2,
    backgroundColor: '#4ade80',
    top: 0,
    opacity: 0.8,
  },
  dot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotActive: {
    backgroundColor: '#4ade80',
    shadowColor: '#4ade80',
    shadowRadius: 10,
    shadowOpacity: 1,
    elevation: 10,
  },
  dotInactive: {
    backgroundColor: 'rgba(74, 222, 128, 0.3)',
  }
});