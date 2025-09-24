import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const ScenarioCard = ({ 
  title, 
  description, 
  difficulty = 'medium', // easy, medium, hard
  onPress,
  style = {},
  isSelected = false // Added isSelected prop
}) => {
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);
  
  const getDifficultyColor = () => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return ['#4ade80', '#16a34a'];
      case 'medium':
        return ['#fbbf24', '#d97706'];
      case 'hard':
        return ['#ef4444', '#b91c1c'];
      default:
        return ['#fbbf24', '#d97706'];
    }
  };
  
  const getDifficultyText = () => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'Facile';
      case 'medium':
        return 'Moyen';
      case 'hard':
        return 'Difficile';
      default:
        return 'Moyen';
    }
  };
  
  const handlePressIn = async () => {
    scale.value = withSpring(0.95);
    rotate.value = withTiming(-1, { duration: 200 });
    
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Haptics not available
    }
  };
  
  const handlePressOut = () => {
    scale.value = withSpring(1);
    rotate.value = withTiming(0, { duration: 200 });
  };
  
  const handlePress = () => {
    onPress && onPress();
  };
  
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value * (isSelected ? 1.05 : 1) }, // Scale up when selected
        { rotateZ: `${rotate.value}deg` }
      ]
    };
  });
  
  // Dynamic border color based on selection
  const borderColor = isSelected ? '#c9a66b' : 'rgba(201, 166, 107, 0.6)';
  const borderWidth = isSelected ? 3 : 2;
  
  return (
    <Animated.View style={[animatedStyle, styles.cardContainer, style]}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        style={styles.touchable}
      >
        <LinearGradient
          colors={isSelected ? ['#4a2c14', '#3d2314'] : ['#3d2314', '#2a1a0f']}
          style={[
            styles.gradient,
            {
              borderColor: borderColor,
              borderWidth: borderWidth,
              shadowColor: isSelected ? '#c9a66b' : '#000',
              shadowOffset: { width: 0, height: isSelected ? 8 : 4 },
              shadowOpacity: isSelected ? 0.3 : 0.2,
              shadowRadius: isSelected ? 12 : 6,
              elevation: isSelected ? 8 : 4,
            }
          ]}
        >
          {/* Selection indicator */}
          {isSelected && (
            <View style={styles.selectionIndicator}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
          )}
          
          <View style={styles.headerContainer}>
            <Text style={[styles.titleText, isSelected && { color: '#f5e1c8' }]}>
              {title}
            </Text>
            <View style={styles.difficultyBadge}>
              <LinearGradient
                colors={getDifficultyColor()}
                style={styles.difficultyGradient}
              />
              <Text style={styles.difficultyText}>{getDifficultyText()}</Text>
            </View>
          </View>
          
          <Text style={[styles.descriptionText, isSelected && { color: 'rgba(245, 225, 200, 0.9)' }]}>
            {description}
          </Text>
          
          <View style={styles.buttonContainer}>
            <View style={[
              styles.startButton, 
              isSelected && { backgroundColor: 'rgba(201, 166, 107, 0.4)' }
            ]}>
              <Text style={[
                styles.startButtonText,
                isSelected && { color: '#f5e1c8', fontWeight: 'bold' }
              ]}>
                {isSelected ? 'Sélectionné' : 'Commencer'}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: width * 0.85,
  },
  touchable: {
    overflow: 'hidden',
    borderRadius: 12,
  },
  gradient: {
    borderRadius: 12,
    padding: 20,
  },
  selectionIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#c9a66b',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  checkmark: {
    color: '#1a0e0a',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleText: {
    color: '#f5e1c8',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    paddingRight: 8,
  },
  difficultyBadge: {
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  difficultyGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    opacity: 0.2,
    borderRadius: 100,
  },
  difficultyText: {
    color: '#f5e1c8',
    fontSize: 12,
  },
  descriptionText: {
    color: 'rgba(245, 225, 200, 0.8)',
    marginBottom: 16,
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  startButton: {
    backgroundColor: 'rgba(201, 166, 107, 0.2)',
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  startButtonText: {
    color: '#c9a66b',
    fontSize: 14,
  },
});

export default ScenarioCard;