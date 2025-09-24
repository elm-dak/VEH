import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { Dimensions, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const Door = ({ onOpen, isOpen = false }) => {
  const doorOpen = useSharedValue(0);
  const doorWidth = Math.min(width * 0.8, 300);
  const doorHeight = Math.min(height * 0.7, 400);

  useEffect(() => {
    console.log("Door component - isOpen changed to:", isOpen);
    if (isOpen) {
      doorOpen.value = withTiming(1, { 
        duration: 1500, 
        easing: Easing.out(Easing.cubic) 
      });
    } else {
      doorOpen.value = withTiming(0, { 
        duration: 800, 
        easing: Easing.in(Easing.cubic) 
      });
    }
  }, [isOpen]);

  const handlePress = async () => {
    if (isOpen) return; // Prevent multiple presses when door is already opening
    
    console.log("Door pressed, triggering haptics and animation");
    
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      console.log("Haptics not available:", e);
    }
    
    // Start door animation
    doorOpen.value = withTiming(1, { 
      duration: 1500, 
      easing: Easing.out(Easing.cubic)
    });
    
    // Call onOpen after a short delay to allow animation to start
    setTimeout(() => {
      onOpen && onOpen();
    }, 300);
  };

  const leftDoorStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      doorOpen.value, 
      [0, 1], 
      [0, -doorWidth * 0.45]
    );
    const rotateY = interpolate(
      doorOpen.value, 
      [0, 1], 
      [0, -25]
    );
    const opacity = interpolate(
      doorOpen.value, 
      [0, 0.8, 1], 
      [1, 0.8, 0.3]
    );

    return {
      opacity,
      transform: [
        { translateX },
        { perspective: 1000 },
        { rotateY: `${rotateY}deg` },
      ],
    };
  });

  const rightDoorStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      doorOpen.value, 
      [0, 1], 
      [0, doorWidth * 0.45]
    );
    const rotateY = interpolate(
      doorOpen.value, 
      [0, 1], 
      [0, 25]
    );
    const opacity = interpolate(
      doorOpen.value, 
      [0, 0.8, 1], 
      [1, 0.8, 0.3]
    );

    return {
      opacity,
      transform: [
        { translateX },
        { perspective: 1000 },
        { rotateY: `${rotateY}deg` },
      ],
    };
  });

  const lightBeamStyle = useAnimatedStyle(() => {
    const opacity = interpolate(doorOpen.value, [0, 0.3, 0.7, 1], [0, 0.1, 0.4, 0.8]);
    const scale = interpolate(doorOpen.value, [0, 1], [0, 2]);
    
    return {
      opacity,
      transform: [{ scale }],
    };
  });

  const doorFrameStyle = useAnimatedStyle(() => {
    const scale = interpolate(doorOpen.value, [0, 1], [1, 1.1]);
    
    return {
      transform: [{ scale }],
    };
  });

  return (
    <TouchableOpacity 
      activeOpacity={0.9} 
      onPress={handlePress}
      disabled={isOpen}
      style={{ alignItems: 'center', justifyContent: 'center' }}
    >
      <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
        {/* Light beam behind door */}
        <Animated.View 
          style={[
            lightBeamStyle, 
            { 
              position: 'absolute',
              width: doorWidth * 2,
              height: doorHeight * 2,
              zIndex: -1,
              borderRadius: doorWidth,
            }
          ]}
        >
          <LinearGradient
            colors={['#f7d058', '#f9b208', '#f7d058']}
            style={{ 
              width: '100%', 
              height: '100%', 
              borderRadius: doorWidth,
              opacity: 0.6 
            }}
          />
        </Animated.View>
        
        {/* Door frame */}
        <Animated.View 
          style={[
            doorFrameStyle,
            {
              width: doorWidth,
              height: doorHeight,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderWidth: 4,
              borderColor: '#c9a66b',
              backgroundColor: 'rgba(10, 5, 0, 0.9)',
              overflow: 'hidden',
            }
          ]}
        >
          {/* Left door */}
          <Animated.View 
            style={[
              leftDoorStyle, 
              { 
                position: 'absolute', 
                left: 0, 
                top: 0, 
                width: '50%', 
                height: '100%',
                borderRightWidth: 2,
                borderRightColor: '#c9a66b',
              }
            ]}
          >
            <LinearGradient
              colors={['#3d2314', '#2a1a0f']}
              style={{ width: '100%', height: '100%' }}
            />
            {/* Door decorations */}
            <View style={{ 
              position: 'absolute', 
              inset: 16, 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <View style={{
                borderWidth: 2,
                borderColor: 'rgba(201, 166, 107, 0.5)',
                borderRadius: 8,
                width: '100%',
                height: '100%',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <View style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: 'rgba(201, 166, 107, 0.3)',
                  borderWidth: 1,
                  borderColor: '#c9a66b',
                }} />
              </View>
            </View>
          </Animated.View>
          
          {/* Right door */}
          <Animated.View 
            style={[
              rightDoorStyle, 
              { 
                position: 'absolute', 
                right: 0, 
                top: 0, 
                width: '50%', 
                height: '100%',
                borderLeftWidth: 2,
                borderLeftColor: '#c9a66b',
              }
            ]}
          >
            <LinearGradient
              colors={['#3d2314', '#2a1a0f']}
              style={{ width: '100%', height: '100%' }}
            />
            {/* Door decorations */}
            <View style={{ 
              position: 'absolute', 
              inset: 16, 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <View style={{
                borderWidth: 2,
                borderColor: 'rgba(201, 166, 107, 0.5)',
                borderRadius: 8,
                width: '100%',
                height: '100%',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <View style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: 'rgba(201, 166, 107, 0.3)',
                  borderWidth: 1,
                  borderColor: '#c9a66b',
                }} />
              </View>
            </View>
          </Animated.View>
        </Animated.View>
        
        {/* Door base */}
        <View 
          style={{
            width: doorWidth,
            height: 15,
            backgroundColor: 'rgba(201, 166, 107, 0.8)',
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
          }}
        />
      </View>
    </TouchableOpacity>
  );
};

export default Door;