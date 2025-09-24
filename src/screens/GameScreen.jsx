import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
    BackHandler,
    Dimensions,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image
} from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { scenarios } from '../constants/gameScenarios';

const { width, height } = Dimensions.get('window');

const GameScreen = ({ navigation, route }) => {
  // Extract route params
  const routeParams = route?.params || {};
  const { playerName = 'Aventurier', scenarioId = 0, startScenario = 0 } = routeParams;
  
  // ALL STATE HOOKS FIRST
  const [currentScenario, setCurrentScenario] = useState(startScenario);
  const [gameHistory, setGameHistory] = useState([]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // ALL SHARED VALUES
  const fadeAnim = useSharedValue(0);
  const scaleAnim = useSharedValue(0.9);
  const translateYAnim = useSharedValue(20);
  const bgShimmerAnim = useSharedValue(0);
  
  // Choice animations - individual shared values
  const choice0Anim = useSharedValue(0);
  const choice1Anim = useSharedValue(0);
  const choice2Anim = useSharedValue(0);
  const choice3Anim = useSharedValue(0);
  const choice4Anim = useSharedValue(0);
  const choice5Anim = useSharedValue(0);

  // ALL REFS
  const choiceAnimValues = useRef([choice0Anim, choice1Anim, choice2Anim, choice3Anim, choice4Anim, choice5Anim]).current;

  // ALL ANIMATED STYLES - MUST BE AT TOP LEVEL
  const contentAnimStyle = useAnimatedStyle(() => {
    return {
      opacity: fadeAnim.value,
      transform: [
        { scale: scaleAnim.value },
        { translateY: translateYAnim.value },
      ],
    };
  });
  
  const bgGradientStyle = useAnimatedStyle(() => {
    return {
      opacity: bgShimmerAnim.value * 0.3 + 0.7,
    };
  });

  const fadeAnimStyle = useAnimatedStyle(() => {
    return {
      opacity: fadeAnim.value,
    };
  });

  // Individual choice animation styles
  const choice0Style = useAnimatedStyle(() => ({
    opacity: choice0Anim.value,
    transform: [{ translateX: choice0Anim.value * 0 - 20 * (1 - choice0Anim.value) }],
  }));

  const choice1Style = useAnimatedStyle(() => ({
    opacity: choice1Anim.value,
    transform: [{ translateX: choice1Anim.value * 0 - 20 * (1 - choice1Anim.value) }],
  }));

  const choice2Style = useAnimatedStyle(() => ({
    opacity: choice2Anim.value,
    transform: [{ translateX: choice2Anim.value * 0 - 20 * (1 - choice2Anim.value) }],
  }));

  const choice3Style = useAnimatedStyle(() => ({
    opacity: choice3Anim.value,
    transform: [{ translateX: choice3Anim.value * 0 - 20 * (1 - choice3Anim.value) }],
  }));

  const choice4Style = useAnimatedStyle(() => ({
    opacity: choice4Anim.value,
    transform: [{ translateX: choice4Anim.value * 0 - 20 * (1 - choice4Anim.value) }],
  }));

  const choice5Style = useAnimatedStyle(() => ({
    opacity: choice5Anim.value,
    transform: [{ translateX: choice5Anim.value * 0 - 20 * (1 - choice5Anim.value) }],
  }));

  // Array of choice styles for easy access
  const choiceStyles = [choice0Style, choice1Style, choice2Style, choice3Style, choice4Style, choice5Style];

  // Get current scenario data
  const currentScenarioData = scenarios.find(s => s.id === currentScenario);

  // CALLBACKS
  const handleChoice = useCallback(async (nextScenario) => {
    if (isTransitioning) return;
    
    console.log("Choice selected, navigating to scenario:", nextScenario);
    
    setIsTransitioning(true);
    
    try {
      if (Platform.OS === 'ios') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (e) {
      console.log("Haptics not available:", e);
    }

    fadeAnim.value = withTiming(0, { duration: 400 });
    scaleAnim.value = withTiming(0.95, { duration: 400 });
    
    setTimeout(() => {
      setGameHistory(prev => [...prev, currentScenario]);
      setCurrentScenario(nextScenario);
      
      scaleAnim.value = 0.9;
      
      fadeAnim.value = withTiming(1, { duration: 600 });
      scaleAnim.value = withTiming(1, { duration: 600 });
      translateYAnim.value = withTiming(0, { duration: 600 });
      
      setTimeout(() => {
        choiceAnimValues.forEach((anim, index) => {
          anim.value = 0;
          anim.value = withDelay(
            200 + index * 100, 
            withTiming(1, { duration: 500 })
          );
        });
        
        setIsTransitioning(false);
      }, 300);
    }, 500);
  }, [isTransitioning, currentScenario, fadeAnim, scaleAnim, translateYAnim, choiceAnimValues]);

  const handleGoBack = useCallback(async () => {
    if (gameHistory.length > 0 && !isTransitioning) {
      setIsTransitioning(true);
      
      try {
        if (Platform.OS === 'ios') {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      } catch (e) {
        console.log("Haptics not available:", e);
      }

      fadeAnim.value = withTiming(0, { duration: 300 });
      scaleAnim.value = withTiming(0.9, { duration: 300 });
      
      setTimeout(() => {
        const previousScenario = gameHistory[gameHistory.length - 1];
        setGameHistory(prev => prev.slice(0, -1));
        setCurrentScenario(previousScenario);
        
        fadeAnim.value = withTiming(1, { duration: 400 });
        scaleAnim.value = withTiming(1, { duration: 400 });
        
        setTimeout(() => {
          choiceAnimValues.forEach((anim, index) => {
            anim.value = 0;
            anim.value = withDelay(
              100 + index * 100, 
              withTiming(1, { duration: 500 })
            );
          });
          
          setIsTransitioning(false);
        }, 200);
      }, 300);
    }
  }, [gameHistory, isTransitioning, fadeAnim, scaleAnim, choiceAnimValues]);
  
  const handleExitGame = useCallback(async () => {
    try {
      if (Platform.OS === 'ios') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (e) {
      console.log("Haptics not available:", e);
    }
    
    fadeAnim.value = withTiming(0, { duration: 400 });
    
    setTimeout(() => {
      navigation.navigate('ScenarioSelection', { playerName });
    }, 400);
  }, [fadeAnim, navigation, playerName]);

  // SINGLE EFFECT HOOK
  useEffect(() => {
    console.log("=== GameScreen Debug Info ===");
    console.log("Platform:", Platform.OS);
    console.log("Route params:", routeParams);
    console.log("Current scenario ID:", currentScenario);
    console.log("Total scenarios available:", scenarios.length);
    console.log("Available scenario IDs:", scenarios.map(s => s.id));
    
    setIsLoaded(true);
    
    // Play entrance animation
    const startAnimations = () => {
      fadeAnim.value = withTiming(1, { duration: 800 });
      scaleAnim.value = withTiming(1, { duration: 700 });
      translateYAnim.value = withTiming(0, { duration: 700 });

      choiceAnimValues.forEach((anim, index) => {
        anim.value = 0;
        anim.value = withDelay(
          1000 + index * 150, 
          withTiming(1, { duration: 600 })
        );
      });
    };

    // Background animation
    const animateBackground = () => {
      bgShimmerAnim.value = withSequence(
        withTiming(1, { duration: 3000 }),
        withTiming(0, { duration: 3000 })
      );
      
      setTimeout(animateBackground, 6000);
    };
    
    setTimeout(startAnimations, 100);
    animateBackground();
    
    // Handle back button for Android
    let backHandler;
    if (Platform.OS === 'android') {
      backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          if (gameHistory.length > 0) {
            handleGoBack();
            return true;
          }
          return false;
        }
      );
    }

    return () => {
      if (backHandler) {
        backHandler.remove();
      }
    };
  }, [currentScenario, fadeAnim, scaleAnim, translateYAnim, choiceAnimValues, bgShimmerAnim, gameHistory, handleGoBack, routeParams]);

  console.log("=== Current Scenario Debug ===");
  console.log("Looking for scenario ID:", currentScenario);
  console.log("Found scenario:", currentScenarioData ? "YES" : "NO");
  console.log("Scenario has choices:", currentScenarioData?.choices?.length || 0);

  // EARLY RETURNS
  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={['#1a0e0a', '#2a1a0f', '#3d2314']}
          style={styles.loadingContainer}
        >
          <Text style={styles.loadingText}>Chargement...</Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }
  
  if (!currentScenarioData) {
    console.log("Scenario not found for id:", currentScenario);
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={['#1a0e0a', '#2a1a0f', '#3d2314']}
          style={styles.fullContainer}
        >
          <View style={styles.centeredContainer}>
            <Animated.View
              style={[styles.endGameCard, contentAnimStyle]}
            >
              <Text style={styles.endGameTitle}>
                Fin de l'Aventure
              </Text>
              <Text style={styles.endGameSubtitle}>
                Votre voyage se termine ici, {playerName}.
              </Text>
              <Text style={styles.endGameDebug}>
                Scénario #{currentScenario} introuvable
              </Text>
              
              <TouchableOpacity
                onPress={() => navigation.navigate('ScenarioSelection', { playerName })}
                style={styles.restartButton}
              >
                <LinearGradient
                  colors={['#c9a66b', '#a38953']}
                  style={styles.restartButtonGradient}
                >
                  <Text style={styles.restartButtonText}>
                    Nouvelle Aventure
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  console.log("=== Choices Debug ===");
  console.log("Current scenario choices:", JSON.stringify(currentScenarioData?.choices, null, 2));

  // MAIN RENDER
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1a0e0a', '#2a1a0f', '#3d2314']}
        style={styles.fullContainer}
      >        
        <Animated.View style={[bgGradientStyle, styles.absoluteFull]}>
          <LinearGradient
            colors={['rgba(201, 166, 107, 0.1)', 'rgba(201, 166, 107, 0.05)', 'rgba(61, 35, 20, 0.1)']}
            style={styles.fullSize}
          />
        </Animated.View>
        
        {/* Header with exit button */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={handleExitGame}
            style={styles.exitButton}
          >
            <Text style={styles.exitButtonText}>Quitter</Text>
          </TouchableOpacity>
          
          <Text style={styles.playerName}>
            {playerName}
          </Text>
        </View>
        
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[contentAnimStyle, styles.gameCard]}
          >
            <View style={styles.scenarioHeader}>
              {currentScenarioData.imageBase64 && (
                <AnimatedImageFadeIn
                  uri={currentScenarioData.imageBase64}
                />
              )}
              
              {currentScenarioData.title && (
                <Text style={styles.scenarioTitle}>
                  {currentScenarioData.title}
                </Text>
              )}
              
              <View style={styles.scenarioTextContainer}>
                <Text style={styles.scenarioText}>
                  {currentScenarioData.text}
                </Text>
              </View>
            </View>

            {/* Choices Section */}
            <View style={styles.choicesContainer}>
              {currentScenarioData.choices && currentScenarioData.choices.length > 0 ? (
                currentScenarioData.choices.map((choice, index) => {
                  console.log(`Rendering choice ${index}:`, JSON.stringify(choice, null, 2));
                  return (
                    <Animated.View
                      key={choice.id || `choice-${index}`}
                      style={[styles.choiceWrapper, choiceStyles[index]]}
                    >
                      <TouchableOpacity
                        onPress={() => !isTransitioning && handleChoice(choice.nextScenario)}
                        style={[
                          styles.choiceButton,
                          isTransitioning && styles.choiceButtonDisabled
                        ]}
                        disabled={isTransitioning}
                        activeOpacity={0.7}
                      >
                        <LinearGradient
                          colors={['#3d2314', '#2a1a0f']}
                          style={[
                            styles.choiceButtonGradient,
                            isTransitioning && styles.choiceButtonGradientDisabled
                          ]}
                        >
                          <Text style={styles.choiceButtonText}>
                            {choice.text}
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </Animated.View>
                  );
                })
              ) : (
                <View style={styles.noChoicesContainer}>
                  <Text style={styles.noChoicesText}>
                    Aucun choix disponible pour ce scénario.
                  </Text>
                  <Text style={styles.noChoicesDebug}>
                    ID du scénario: {currentScenario}
                  </Text>
                </View>
              )}
            </View>

            {gameHistory.length > 0 && (
              <Animated.View style={fadeAnimStyle}>
                <TouchableOpacity
                  onPress={handleGoBack}
                  style={[
                    styles.backButton,
                    isTransitioning && styles.backButtonDisabled
                  ]}
                  disabled={isTransitioning}
                  activeOpacity={0.7}
                >
                  <Text style={styles.backButtonText}>
                    Retour En Arrière
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            )}
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a0e0a',
  },
  fullContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#c9a66b',
    fontSize: 18,
    fontWeight: 'bold',
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  endGameCard: {
    backgroundColor: 'rgba(139, 69, 19, 0.3)',
    padding: 32,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(201, 166, 107, 0.3)',
  },
  endGameTitle: {
    color: '#c9a66b',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  endGameSubtitle: {
    color: '#f5e1c8',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  endGameDebug: {
    color: 'rgba(201, 166, 107, 0.7)',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 32,
  },
  restartButton: {
    marginTop: 16,
  },
  restartButtonGradient: {
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(201, 166, 107, 0.3)',
  },
  restartButtonText: {
    color: '#1a0e0a',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  absoluteFull: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  fullSize: {
    width: '100%',
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  exitButton: {
    backgroundColor: 'rgba(139, 69, 19, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(201, 166, 107, 0.3)',
  },
  exitButtonText: {
    color: '#c9a66b',
    fontSize: 14,
  },
  playerName: {
    color: '#c9a66b',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    padding: 16,
  },
  gameCard: {
    backgroundColor: 'rgba(139, 69, 19, 0.2)',
    padding: 24,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(201, 166, 107, 0.3)',
  },
  scenarioHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  scenarioIcon: {
    width: 80,
    height: 80,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scenarioIconGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
    opacity: 0.7,
  },
  scenarioIconContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scenarioIconText: {
    color: '#1a0e0a',
    fontSize: 20,
    fontWeight: 'bold',
  },
  scenarioTitle: {
    color: '#f5e1c8',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  scenarioTextContainer: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(201, 166, 107, 0.3)',
    paddingVertical: 16,
    width: '100%',
  },
  scenarioText: {
    color: 'rgba(245, 225, 200, 0.9)',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  choicesContainer: {
    gap: 20,
  },
  choiceWrapper: {
    width: '100%',
  },
  choiceButton: {
    borderRadius: 12,
  },
  choiceButtonDisabled: {
    opacity: 0.5,
  },
  choiceButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(201, 166, 107, 0.6)',
  },
  choiceButtonGradientDisabled: {
    borderColor: 'rgba(201, 166, 107, 0.3)',
  },
  choiceButtonText: {
    color: '#f5e1c8',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 22,
  },
  noChoicesContainer: {
    backgroundColor: 'rgba(139, 69, 19, 0.3)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201, 166, 107, 0.3)',
  },
  noChoicesText: {
    color: '#c9a66b',
    textAlign: 'center',
    fontSize: 16,
  },
  noChoicesDebug: {
    color: 'rgba(201, 166, 107, 0.7)',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 8,
  },
  backButton: {
    marginTop: 32,
    backgroundColor: 'rgba(139, 69, 19, 0.6)',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201, 166, 107, 0.5)',
  },
  backButtonDisabled: {
    opacity: 0.5,
  },
  backButtonText: {
    color: '#c9a66b',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  scenarioImageWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  scenarioImage: {
    width: '90%',
    height: 180,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(201, 166, 107, 0.5)',
    backgroundColor: '#2a1a0f',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
  },
});

// Animated fade-in image component
const AnimatedImageFadeIn = ({ uri }) => {
  const fadeAnim = useSharedValue(0);
  useEffect(() => {
    fadeAnim.value = withTiming(1, { duration: 700 });
  }, [uri]);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
  }));
  return (
    <Animated.View style={[styles.scenarioImageWrapper, animatedStyle]}>
      <Image
        source={{ uri }}
        style={styles.scenarioImage}
        resizeMode="cover"
      />
    </Animated.View>
  );
};

export default GameScreen;