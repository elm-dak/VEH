import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View
} from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';

import Door from '../components/Door';
import ScenarioCard from '../components/ScenarioCard';
import { availableScenarios, scenarios } from '../constants/gameScenarios';

const { width, height } = Dimensions.get('window');

const ScenarioSelectionScreen = ({ navigation, route }) => {
  const { playerName } = route.params || { playerName: 'Aventurier' };
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [doorOpen, setDoorOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  
  const titleOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const cardsScale = useSharedValue(0.9);
  const cardsOpacity = useSharedValue(0);
  const scrollViewRef = useRef(null);
  
  useEffect(() => {
    // Sequential animations
    titleOpacity.value = withDelay(
      300, 
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })
    );
    
    subtitleOpacity.value = withDelay(
      600, 
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })
    );
    
    cardsOpacity.value = withDelay(
      900, 
      withTiming(1, { duration: 1000 })
    );
    
    cardsScale.value = withDelay(
      900, 
      withSpring(1, { damping: 12, stiffness: 90 })
    );
  }, []);
  
  const playDoorSound = async () => {
    try {
      console.log("Attempting to load scenario selection door sound...");
      const { sound: doorSound } = await Audio.Sound.createAsync(
        require('../../assets/sounds/dooropen.wav'),
        { shouldPlay: true, volume: 0.7 }
      );
      console.log("Scenario selection door sound loaded and played successfully");
    } catch (e) {
      console.log("Error loading scenario selection door sound:", e);
    }
  };
  
  const handleSelectScenario = async (scenario) => {
    if (isNavigating) return;
    
    console.log("=== Scenario Selection Debug ===");
    console.log("Scenario selected:", scenario);
    console.log("Available scenarios in scenarios array:", scenarios.map(s => ({ id: s.id, title: s.title })));
    
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      console.log("Haptics not available:", e);
    }
    
    setSelectedScenario(scenario);
    setIsNavigating(true);
    
    // Trigger door opening and navigation immediately
    setTimeout(() => {
      handleStartAdventure(scenario);
    }, 500);
  };
  
  const handleStartAdventure = async (scenario = selectedScenario) => {
    if (!scenario) {
      console.log("No scenario selected, cannot start adventure");
      setIsNavigating(false);
      return;
    }
    
    console.log("Starting adventure with scenario:", scenario);
    
    try {
      // Play door opening sound
      await playDoorSound();
      
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      console.log("Haptics/Sound not available:", e);
    }
    
    // Open the door
    setDoorOpen(true);
    
    // Wait for door animation before navigating
    setTimeout(() => {
      // Map scenario selection to actual starting scenario IDs
      // Since your scenarios array only goes 0-10, we'll map everything to start at 0
      let actualStartScenario = 0; // Always start with the first scenario
      
      // Log the mapping for debugging
      console.log("=== Scenario Mapping Debug ===");
      console.log("Selected scenario ID:", scenario.id);
      console.log("Available scenario IDs in scenarios array:", scenarios.map(s => s.id));
      console.log("Mapped to start scenario:", actualStartScenario);
      
      // Always start with scenario 0 since that's what's guaranteed to exist
      const targetScenario = scenarios.find(s => s.id === actualStartScenario);
      console.log("Target scenario data:", targetScenario);
      
      if (!targetScenario) {
        console.error("ERROR: Target scenario not found, this should not happen!");
        setIsNavigating(false);
        setDoorOpen(false);
        setSelectedScenario(null);
        return;
      }
      
      console.log("Navigating to Game with params:", {
        playerName,
        scenarioId: scenario.id,
        startScenario: actualStartScenario
      });
      
      // Navigate to game
      navigation.navigate('Game', {
        playerName,
        scenarioId: scenario.id,
        startScenario: actualStartScenario,
        scenarioData: scenario
      });
      
      // Reset states after navigation
      setTimeout(() => {
        setIsNavigating(false);
        setDoorOpen(false);
        setSelectedScenario(null);
      }, 500);
    }, 1500); // Increased delay to allow door animation to complete
  };
  
  const titleStyle = useAnimatedStyle(() => {
    return {
      opacity: titleOpacity.value,
      transform: [
        { translateY: withTiming(titleOpacity.value * 0, { duration: 800 }) }
      ]
    };
  });
  
  const subtitleStyle = useAnimatedStyle(() => {
    return {
      opacity: subtitleOpacity.value,
      transform: [
        { translateY: withTiming(subtitleOpacity.value * 0, { duration: 800 }) }
      ]
    };
  });
  
  const cardsContainerStyle = useAnimatedStyle(() => {
    return {
      opacity: cardsOpacity.value,
      transform: [
        { scale: cardsScale.value }
      ]
    };
  });
  
  // Create animated background particles
  const particles = Array.from({ length: 15 }).map(() => ({
    top: Math.random() * height,
    left: Math.random() * width,
    size: Math.random() * 2 + 1,
    opacity: Math.random() * 0.3 + 0.1,
  }));
  
  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#1a0e0a" />
      
      {/* Background */}
      <LinearGradient
        colors={['#1a0e0a', '#2a1a0f', '#3d2314']}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Floating particles */}
      {particles.map((particle, index) => (
        <Animated.View
          key={`particle-${index}`}
          style={[
            styles.particle,
            {
              top: particle.top,
              left: particle.left,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
            }
          ]}
        />
      ))}
      
      <View style={styles.container}>
        {/* Fixed header section */}
        <View style={styles.headerSection}>
          <Animated.View style={[titleStyle, styles.titleContainer]}>
            <Text style={styles.titleText}>
              Choisissez votre aventure,
            </Text>
          </Animated.View>
          
          <Animated.View style={[subtitleStyle, styles.subtitleContainer]}>
            <Text style={styles.playerNameText}>
              {playerName}
            </Text>
            <Text style={styles.subtitleText}>
              Chaque histoire forge un destin différent
            </Text>
          </Animated.View>
        </View>
        
        {/* Scrollable cards section */}
        <View style={styles.scrollSection}>
          <Animated.View style={[cardsContainerStyle, styles.cardsContainer]}>
            <ScrollView
              ref={scrollViewRef}
              contentContainerStyle={styles.scrollViewContent}
              showsVerticalScrollIndicator={false}
              scrollEnabled={!isNavigating} // Disable scrolling during navigation
              alwaysBounceVertical={true}
            >
              {availableScenarios.map((item, index) => (
                <View 
                  key={item.id.toString()} 
                  style={[styles.cardWrapper, index > 0 && { marginTop: 12 }]}
                >
                  <ScenarioCard
                    title={item.title}
                    description={item.description}
                    difficulty={item.difficulty}
                    onPress={() => !isNavigating && handleSelectScenario(item)}
                    isSelected={selectedScenario?.id === item.id}
                  />
                </View>
              ))}
            </ScrollView>
          </Animated.View>
        </View>
      </View>
      
      {/* Door overlay - shows when door is opening */}
      {doorOpen && (
        <View style={styles.doorOverlay}>
          <View style={{ transform: [{ scale: 0.8 }] }}>
            <Door 
              isOpen={true} 
              onOpen={() => {
                // Door animation completed
                console.log("Door animation completed");
              }}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#1a0e0a',
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  particle: {
    position: 'absolute',
    borderRadius: 100,
    backgroundColor: '#c9a66b',
    zIndex: 1,
  },
  headerSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    zIndex: 2,
  },
  titleContainer: {
    marginBottom: 4,
  },
  titleText: {
    color: '#c9a66b',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitleContainer: {
    marginBottom: 16,
  },
  playerNameText: {
    color: '#c9a66b',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitleText: {
    color: 'rgba(245, 225, 200, 0.7)',
    textAlign: 'center',
    marginTop: 4,
    fontSize: 14,
  },
  scrollSection: {
    flex: 1,
    paddingHorizontal: 16,
    zIndex: 2,
  },
  cardsContainer: {
    flex: 1,
    width: '100%',
  },
  cardWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  scrollViewContent: {
    paddingBottom: 60,
    paddingTop: 8,
  },
  doorOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 10,
  },
});

export default ScenarioSelectionScreen;