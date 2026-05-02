import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation, Platform, UIManager } from 'react-native';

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

  if (!data) return null;

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(!isExpanded);
  };

  return (
    <View style={styles.card}>
      {/* Minimalist Close Button */}
      <TouchableOpacity style={styles.closeButton} onPress={onClose}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={toggleExpand} activeOpacity={0.9}>
        <View style={styles.header}>
          <Text style={styles.title}>{data.name}</Text>
          <Text style={styles.chevron}>{isExpanded ? 'Show less' : 'Show More'}</Text>
        </View>
      </TouchableOpacity>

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
    // Ultra-light tint instead of heavy green
    backgroundColor: 'rgba(255, 255, 255, 0.75)', 
    borderRadius: 32,
    padding: 24,
    width: '100%',
    marginBottom: 20,
    // The "Glass" border: very thin and white
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    // Shadow for depth without tackiness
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
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#000000ff', // Subtle slate color
    fontSize: 16,
    fontWeight: '300',
  },
  header: {
    alignItems: 'center',
    paddingTop: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b', // Deep slate for high-end contrast
    letterSpacing: -0.5,
  },
  chevron: {
    fontSize: 12,
    fontWeight: '600',
    color: '#585858ff', // Accent color for the action
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  expandedContent: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
  },
  info: {
    fontSize: 16,
    color: '#000000ff',
    lineHeight: 24,
    marginBottom: 20,
  },
  factBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)', // Extremely subtle green wash
    padding: 16,
    borderRadius: 20,
    borderLeftWidth: 3,
    borderLeftColor: '#000000ff',
  },
  factBadge: {
    backgroundColor: '#000000ff',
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
    color: '#000000ff',
    fontWeight: '500',
    lineHeight: 20,
  },
});