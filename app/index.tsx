import React, { useState, useRef, useEffect } from 'react';
import { Stack } from 'expo-router';
import { View, StyleSheet, TouchableOpacity, Text, ActivityIndicator, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';

// Custom modular imports
import { fetchStoryFromImage } from '../services/gemini';
import { StoryCard } from '../components/StoryCard';
import { DiscoveryRadar } from '../components/DiscoveryRadar';
import { COLORS } from '../constants/theme';

export default function App() {
  // 1. Hooks and State
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  
  const [loading, setLoading] = useState(false);
  const [story, setStory] = useState<any>(null);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  
  // Radar & Geo State
  const [heading, setHeading] = useState(0);
  const [foundLandmarks, setFoundLandmarks] = useState<any[]>([]);
  const [currentLoc, setCurrentLoc] = useState<any>(null);

  // 2. Permissions and Sensor Setup
  useEffect(() => {
    let magSub: any;
    let locSub: any;

    const setupSensors = async () => {
      // Request Permissions
      const { status: locPermission } = await Location.requestForegroundPermissionsAsync();
      setLocationStatus(locPermission);

      if (locPermission === 'granted') {
        // Track Location
        locSub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, distanceInterval: 5 },
          (loc) => setCurrentLoc(loc.coords)
        );
        Magnetometer.setUpdateInterval(100);
        // Track Heading (Compass)
        magSub = Magnetometer.addListener(data => {
          let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
          if (angle < 0) angle += 360;
          setHeading(angle);
        });
      }
    };

    setupSensors();

    // Clean up on unmount
    return () => {
      if (magSub) magSub.remove();
      if (locSub) locSub.remove();
    };
  }, []);

  // 3. Main Identification Logic
  const handleIdentify = async () => {
    if (!cameraRef.current || !currentLoc) {
      Alert.alert("Wait", "We are still getting your location...");
      return;
    }

    console.log("🚀 [Scan] Starting identification...");
    setLoading(true);
    setStory(null); 

    try {
      // Get exact context for Gemini
      const geo = await Location.reverseGeocodeAsync(currentLoc);
      const context = `${geo[0]?.name || ''} ${geo[0]?.street || ''}, ${geo[0]?.city || ''}`;

      const photo = await cameraRef.current.takePictureAsync({ 
        base64: true, 
        quality: 0.1 
      });

      if (!photo?.base64) throw new Error("Photo capture failed");

      const result = await fetchStoryFromImage(photo.base64, context);
      
      // SAVE the landmark with its coordinates for the Radar
      const newLandmark = {
        ...result,
        coords: {
          latitude: currentLoc.latitude,
          longitude: currentLoc.longitude
        },
        id: Date.now()
      };

      setFoundLandmarks(prev => [...prev, newLandmark]);
      setStory(newLandmark);

    } catch (err) {
      console.error("❌ [Error]", err);
      Alert.alert("Error", "Could not identify this place.");
    } finally {
      setLoading(false);
    }
  };

  // 4. Permission Handlers
  if (!permission || locationStatus === null) {
    return <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionTitle}>Been there, Done that</Text>
        <Text style={styles.permissionText}>We need camera access to tell stories!</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 5. Render Block
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* CAMERA AS BACKGROUND (Fixes the Warning) */}
      <CameraView 
        style={StyleSheet.absoluteFillObject} 
        facing="back" 
        ref={cameraRef}
      />

      {/* OVERLAY UI */}
      <View style={styles.overlay} pointerEvents="box-none">
        

        {/* Story Display */}
        {story && (
  <StoryCard 
    data={story} 
    onClose={() => setStory(null)} 
  />
)}
       {/* Action Button */}
<TouchableOpacity 
  style={[styles.button, loading && { opacity: 0.7 }]} 
  onPress={handleIdentify} 
  disabled={loading}
>
  {loading ? (
    <ActivityIndicator color="#fff" />
  ) : (
    <Text style={styles.buttonText}>Where am I?</Text>
  )}
</TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000' 
  },
  centered: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  overlay: { 
    flex: 1, 
    justifyContent: 'flex-end', 
    padding: 20, 
    alignItems: 'center' 
  },
  permissionTitle: {
  fontSize: 34,
  fontWeight: '900', // Heavy bold
  color: '#000000',  // Pure black
  marginBottom: 8,
  textAlign: 'center',
  letterSpacing: -1.5, // Tight spacing for a modern look
},
  button: { 
  backgroundColor: '#000000', // Solid Black
  width: '60%', 
  paddingVertical: 20, 
  marginBottom: 30,
  borderRadius: 50, // Fully rounded edges
  alignItems: 'center',
  // High-end shadow
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.3,
  shadowRadius: 15,
  elevation: 8
  ,
},
buttonText: { 
  color: '#FFFFFF', // Pure White
  fontWeight: '700', 
  fontSize: 18, 
  letterSpacing: -0.2, // Slightly tighter for a modern look
  //textTransform: 'lowercase', // Optional: leans into the "been there." aesthetic
},
  permissionText: { 
    marginBottom: 20, 
    textAlign: 'center', 
    fontSize: 16 
  }
});