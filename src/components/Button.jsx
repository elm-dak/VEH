import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming
} from 'react-native-reanimated';

const Button = ({ 
  onPress, 
  text, 
  style = {}, 
  textStyle = {}, 
  variant = 'primary', // primary, secondary, outline, gold
  disabled = false,
  size = 'medium', // small, medium, large
}) => {
  
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  
  const getColors = () => {
    if (disabled) return ['#666666', '#444444'];
    
    switch (variant) {
      case 'primary':
        return ['#8a1c1c', '#5a1010'];
      case 'secondary':
        return ['#3d2314', '#2a1a0f'];
      case 'gold':
        return ['#d4ac6e', '#b38c50', '#c9a66b']; // Added gradient stop
      case 'outline':
        return ['transparent', 'transparent'];
      default:
        return ['#8a1c1c', '#5a1010'];
    }
  };
  
  const getBorderColor = () => {
    if (disabled) return 'rgba(255, 255, 255, 0.2)';
    
    switch (variant) {
      case 'primary':
        return 'rgba(255, 255, 255, 0.3)';
      case 'secondary':
        return 'rgba(201, 166, 107, 0.6)';
      case 'gold':
        return 'rgba(255, 255, 255, 0.4)';
      case 'outline':
        return '#c9a66b';
      default:
        return 'rgba(255, 255, 255, 0.3)';
    }
  };
  
  const getTextColor = () => {
    if (disabled) return 'rgba(255, 255, 255, 0.5)';
    
    switch (variant) {
      case 'primary':
        return '#f2e8dc';
      case 'secondary':
        return '#f2e8dc';
      case 'gold':
        return '#1a0e0a';
      case 'outline':
        return '#c9a66b';
      default:
        return '#f2e8dc';
    }
  };
  
  const getPaddingClass = () => {
    switch (size) {
      case 'small':
        return 'py-2 px-4';
      case 'medium':
        return 'py-3 px-6';
      case 'large':
        return 'py-4 px-8';
      default:
        return 'py-3 px-6';
    }
  };
  
  const getTextSize = () => {
    switch (size) {
      case 'small':
        return 'text-sm';
      case 'medium':
        return 'text-base';
      case 'large':
        return 'text-lg';
      default:
        return 'text-base';
    }
  };
  
  const handlePressIn = async () => {
    if (disabled) return;
    
    scale.value = withSpring(0.96, { damping: 15, stiffness: 150 });
    opacity.value = withTiming(0.8, { duration: 150 });
    
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Haptics not available
    }
  };
  
  const handlePressOut = () => {
    if (disabled) return;
    
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
    opacity.value = withTiming(1, { duration: 150 });
  };
  
  const handlePress = () => {
    if (disabled) return;
    
    onPress && onPress();
  };
  
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });
  
  return (
    <Animated.View style={[animatedStyle, style]}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1} // We handle opacity with animation
        className={`rounded-xl overflow-hidden ${disabled ? 'opacity-60' : ''}`}
        disabled={disabled}
      >
        <LinearGradient
          colors={getColors()}
          className={`${getPaddingClass()} rounded-xl`}
          style={{ 
            borderColor: getBorderColor(),
            borderWidth: variant === 'outline' ? 2 : 1.5,
            shadowColor: variant === 'gold' ? '#c9a66b' : '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: variant === 'gold' ? 0.3 : 0.2,
            shadowRadius: 8,
            elevation: 6,
          }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View className="items-center justify-center">
            <Text 
              className={`text-center font-bold ${getTextSize()}`}
              style={[
                { 
                  color: getTextColor(),
                  textShadowColor: variant === 'gold' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                },
                textStyle
              ]}
            >
              {text}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default Button;