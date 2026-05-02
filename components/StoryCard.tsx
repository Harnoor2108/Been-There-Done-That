import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation, Platform, UIManager } from 'react-native';
import * as Speech from 'expo-speech';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface StoryData {
  name: string;
  info: string;
  fun_fact: string;
}

interface StoryCardProps {
  data: StoryData;
  onClose: () => void;
}

export const StoryCard = ({ data, onClose }: StoryCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!data) return null;

  // Stop speech if the component is removed from the screen
  useEffect(() => {
    // Speech.stop() returns a Promise; cleanup must be synchronous, so call it without returning it.
    return () => {
      Speech.stop();
    };
  }, []);

  const toggleSpeech = () => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      const thingToSay = `${data.name}. ${data.info}. Did you know? ${data.fun_fact}`;
      
      Speech.speak(thingToSay, {
        pitch: 1.0,
        rate: 0.9,
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    }
  };

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(!isExpanded);
  };

  const handleClose = () => {
    Speech.stop(); // Stop audio immediately
    setIsSpeaking(false);
    onClose(); // Call the parent's close function
  };

  return (
    <View style={styles.card}>
      {/* Updated Close Button to use handleClose */}
      <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <TouchableOpacity onPress={toggleExpand} activeOpacity={0.9} style={styles.titleContainer}>
          <Text style={styles.title}>{data.name}</Text>
          <Text style={styles.chevron}>{isExpanded ? 'Show less' : 'Show More'}</Text>
        </TouchableOpacity>

        {/* New Audio Toggle Button */}
        <TouchableOpacity 
          onPress={toggleSpeech} 
          style={[styles.audioButton, isSpeaking && styles.audioButtonActive]}
        >
          <Text style={styles.audioText}>
            {isSpeaking ? "Stop Audio" : "Listen to Story"}
          </Text>
        </TouchableOpacity>
      </View>

      {isExpanded && (
        <View style={styles.expandedContent}>
          <Text style={styles.info}>{data.info}</Text>
          
          <View style={styles.factBox}>
            <View style={styles.factBadge}>
              <Text style={styles.factBadgeText}>THE LORE</Text>
            </View>
            <Text style={styles.factText}>{data.fun_fact}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)', 
    borderRadius: 32,
    padding: 24,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    right: 20,
    top: 20,
    zIndex: 10,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 16,
  },
  closeText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    paddingTop: 10,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: -0.5,
  },
  chevron: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  audioButton: {
    backgroundColor: '#000', // Black button to match your "Where am I" style
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginTop: 5,
  },
  audioButtonActive: {
    backgroundColor: '#ff4444', // Changes to red when speaking so it's obvious how to stop it
  },
  audioText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'lowercase',
  },
  expandedContent: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
  },
  info: {
    fontSize: 16,
    color: '#000',
    lineHeight: 24,
    marginBottom: 20,
  },
  factBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.03)', 
    padding: 16,
    borderRadius: 20,
    borderLeftWidth: 3,
    borderLeftColor: '#000',
  },
  factBadge: {
    backgroundColor: '#000',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 8,
  },
  factBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
  },
  factText: {
    fontSize: 15,
    color: '#000',
    fontWeight: '500',
    lineHeight: 20,
  },
});