import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
    Dimensions,
    StatusBar,
    Text,
    View
} from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSequence,
    withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av'; // Using expo-av

import Button from '../components/Button';
import Door from '../components/Door';

const { width, height } = Dimensions.get('window');

const OnboardingScreen = ({ navigation }) => {
  const [doorOpen, setDoorOpen] = useState(false);
  const [sound, setSound] = useState();
  const titleOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const buttonOpacity = useSharedValue(0);
  const backgroundShimmer = useSharedValue(0);
  
  useEffect(() => {
    // Animate title and subtitle
    titleOpacity.value = withDelay(
      500, 
      withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) })
    );
    
    subtitleOpacity.value = withDelay(
      1500, 
      withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) })
    );
    
    buttonOpacity.value = withDelay(
      2500, 
      withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) })
    );
    
    // Animate background shimmer
    const shimmerAnimation = () => {
      backgroundShimmer.value = withSequence(
        withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      );
      
      setTimeout(shimmerAnimation, 6000);
    };
    
    shimmerAnimation();
    
    // Play background music
    const playSound = async () => {
      try {
        console.log("Attempting to load onboarding ambient sound...");
        const { sound } = await Audio.Sound.createAsync(
          require('../../assets/sounds/ambient.mp3'), // Updated path
          { shouldPlay: true, isLooping: true, volume: 0.3 }
        );
        setSound(sound);
        console.log("Onboarding ambient sound loaded successfully");
      } catch (e) {
        console.log("Error loading onboarding ambient sound", e);
      }
    };
    
    // Enable sound - uncomment when you have sound files
    playSound();
    
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);
  
  const playDoorSound = async () => {
    try {
      console.log("Attempting to load onboarding door sound...");
      const { sound: doorSound } = await Audio.Sound.createAsync(
        require('../../assets/sounds/dooropen.wav'), // Updated path
        { shouldPlay: true, volume: 0.7 }
      );
      console.log("Onboarding door sound loaded and played successfully");
    } catch (e) {
      console.log("Error loading onboarding door sound:", e);
    }
  };
  
  const handleEnterGame = async () => {
    try {
      // Play door opening sound
      await playDoorSound();
      
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      console.log("Error with sound or haptics", e);
    }
    
    setDoorOpen(true);
    
    // Navigate after door animation completes
    setTimeout(() => {
      navigation.navigate('PlayerName');
    }, 1500);
  };
  
  const titleStyle = useAnimatedStyle(() => {
    return {
      opacity: titleOpacity.value,
      transform: [
        { 
          translateY: withTiming(titleOpacity.value * 0, { duration: 1000 })
        }
      ]
    };
  });
  
  const subtitleStyle = useAnimatedStyle(() => {
    return {
      opacity: subtitleOpacity.value,
      transform: [
        { 
          translateY: withTiming(subtitleOpacity.value * 0, { duration: 1000 })
        }
      ]
    };
  });
  
  const buttonStyle = useAnimatedStyle(() => {
    return {
      opacity: buttonOpacity.value,
    };
  });
  
  const backgroundStyle = useAnimatedStyle(() => {
    return {
      opacity: withTiming(
        backgroundShimmer.value * 0.2 + 0.8, 
        { duration: 100 }
      ),
    };
  });
  
  const particlesArray = Array.from({ length: 15 });
  
  return (
    <SafeAreaView className="flex-1 bg-veh-dark">
      <StatusBar barStyle="light-content" backgroundColor="#1a0e0a" />
      
      {/* Background */}
      <View className="absolute inset-0">
        <LinearGradient
          colors={['#1a0e0a', '#2a1a0f', '#3d2314']}
          className="absolute inset-0"
        />
        
        {/* Magic particles */}
        {particlesArray.map((_, index) => (
          <Animated.View
            key={`particle-${index}`}
            className="absolute w-1 h-1 rounded-full bg-veh-gold"
            style={{
              top: Math.random() * height,
              left: Math.random() * width,
              opacity: Math.random() * 0.5 + 0.1,
              transform: [{ scale: Math.random() * 2 + 0.5 }]
            }}
          />
        ))}
        
        {/* Magical overlay */}
        <Animated.View style={backgroundStyle} className="absolute inset-0">
          <LinearGradient
            colors={['rgba(201, 166, 107, 0)', 'rgba(201, 166, 107, 0.05)', 'rgba(201, 166, 107, 0)']}
            className="w-full h-full"
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
          />
        </Animated.View>
      </View>
      
      <View className="flex-1 justify-center items-center px-6">
        <Animated.View style={titleStyle} className="mb-4">
          <Text className="text-veh-gold text-3xl font-bold text-center">
            Vous êtes
          </Text>
          <Text className="text-veh-gold text-4xl font-bold text-center mt-1">
            le Héros
          </Text>
        </Animated.View>
        
        <Animated.View style={subtitleStyle} className="mb-8">
          <Text className="text-veh-cream/80 text-center text-base mb-1">
            Votre destin n'est pas écrit
          </Text>
          <Text className="text-veh-cream/80 text-center text-base">
            Vos choix forgeront l'histoire
          </Text>
        </Animated.View>
        
        <View className="w-full items-center">
          <View className="mb-8" style={{ transform: [{ scale: 0.8 }] }}>
            <Door onOpen={handleEnterGame} isOpen={doorOpen} />
          </View>
          
          <Animated.View style={buttonStyle} className="w-full px-8">
            <Button 
              text="Entrer dans l'aventure" 
              onPress={handleEnterGame}
              variant="gold"
              size="large"
            />
          </Animated.View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default OnboardingScreen;