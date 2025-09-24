import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from '../components/Button';

const { width, height } = Dimensions.get('window');

const PlayerNameScreen = ({ navigation }) => {
  const [playerName, setPlayerName] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const inputRef = useRef(null);
  
  const titleOpacity = useSharedValue(0);
  const formOpacity = useSharedValue(0);
  const buttonOpacity = useSharedValue(0);
  
  useEffect(() => {
    // Animate elements with sequence
    titleOpacity.value = withDelay(
      300, 
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })
    );
    
    formOpacity.value = withDelay(
      800, 
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })
    );
    
    buttonOpacity.value = withDelay(
      1300, 
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })
    );
    
    // Auto focus the input after animations
    setTimeout(() => {
      inputRef.current?.focus();
    }, 1500);
  }, []);
  
  const handleContinue = async () => {
    if (!playerName.trim()) {
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch (e) {
        // Haptics not available
      }
      return;
    }
    
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      // Haptics not available
    }
    
    // Navigate to scenario selection
    navigation.navigate('ScenarioSelection', { playerName });
  };
  
  const titleStyle = useAnimatedStyle(() => {
    return {
      opacity: titleOpacity.value,
      transform: [
        { translateY: withTiming(titleOpacity.value * 0, { duration: 800 }) }
      ]
    };
  });
  
  const formStyle = useAnimatedStyle(() => {
    return {
      opacity: formOpacity.value,
      transform: [
        { translateY: withTiming(formOpacity.value * 0, { duration: 800 }) }
      ]
    };
  });
  
  const buttonStyle = useAnimatedStyle(() => {
    return {
      opacity: buttonOpacity.value,
      transform: [
        { translateY: withTiming(buttonOpacity.value * 0, { duration: 800 }) }
      ]
    };
  });
  
  // Generated floating particles for background effect
  const particles = Array.from({ length: 15 }).map(() => ({
    top: Math.random() * height,
    left: Math.random() * width,
    size: Math.random() * 3 + 1,
    opacity: Math.random() * 0.3 + 0.1,
  }));
  
  return (
    <SafeAreaView className="flex-1 bg-veh-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Background */}
        <View className="absolute inset-0">
          <LinearGradient
            colors={['#1a0e0a', '#2a1a0f', '#3d2314']}
            className="absolute inset-0"
          />
          
          {/* Floating particles */}
          {particles.map((particle, index) => (
            <Animated.View
              key={`particle-${index}`}
              className="absolute rounded-full bg-veh-gold"
              style={{
                top: particle.top,
                left: particle.left,
                width: particle.size,
                height: particle.size,
                opacity: particle.opacity,
              }}
            />
          ))}
        </View>
        
        <TouchableOpacity
          activeOpacity={1}
          onPress={Keyboard.dismiss}
          className="flex-1 p-6 justify-center"
        >
          <Animated.View style={titleStyle} className="mb-12">
            <Text className="text-veh-gold text-3xl font-bold text-center mb-2">
              Comment vous appelez-vous,
            </Text>
            <Text className="text-veh-gold text-3xl font-bold text-center">
              aventurier ?
            </Text>
          </Animated.View>
          
          <Animated.View style={formStyle} className="mb-12">
            <View className={`border-b-2 ${inputFocused ? 'border-veh-gold' : 'border-veh-gold/50'} mx-8 py-2`}>
              <TextInput
                ref={inputRef}
                value={playerName}
                onChangeText={setPlayerName}
                placeholder="Entrez votre nom..."
                placeholderTextColor="rgba(201, 166, 107, 0.5)"
                className="text-veh-gold text-center text-xl"
                autoCapitalize="words"
                maxLength={20}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                returnKeyType="done"
                onSubmitEditing={handleContinue}
              />
            </View>
          </Animated.View>
          
          <Animated.View style={buttonStyle} className="items-center">
            <Button
              text="Continuer"
              onPress={handleContinue}
              disabled={!playerName.trim()}
              variant={playerName.trim() ? "gold" : "outline"}
              size="large"
            />
          </Animated.View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default PlayerNameScreen;