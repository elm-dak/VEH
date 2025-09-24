import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming
} from 'react-native-reanimated';

const AnimatedText = ({ 
  text, 
  style = {}, 
  delay = 0, 
  duration = 1500,
  animationType = 'fade' // fade, typewriter, magical
}) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    if (animationType === 'typewriter') {
      setDisplayedText('');
      let index = 0;
      const interval = setInterval(() => {
        if (index <= text.length) {
          setDisplayedText(text.substring(0, index));
          index++;
        } else {
          clearInterval(interval);
        }
      }, duration / text.length);
      
      return () => clearInterval(interval);
    } else {
      setDisplayedText(text);
      
      opacity.value = withDelay(
        delay, 
        withTiming(1, { duration })
      );
      
      translateY.value = withDelay(
        delay,
        withTiming(0, { duration })
      );
    }
  }, [text, animationType]);
  
  const animatedStyle = useAnimatedStyle(() => {
    if (animationType === 'typewriter') {
      return {};
    }
    
    return {
      opacity: opacity.value,
      transform: [{ translateY: translateY.value }]
    };
  });
  
  if (animationType === 'magical') {
    return (
      <View className="flex-row flex-wrap">
        {text.split('').map((char, index) => (
          <Animated.Text
            key={index}
            style={[
              style,
              useAnimatedStyle(() => ({
                opacity: withDelay(
                  delay + index * 50, 
                  withSequence(
                    withTiming(0.7, { duration: 100 }),
                    withTiming(1, { duration: 300 })
                  )
                ),
                transform: [
                  { 
                    translateY: withDelay(
                      delay + index * 50,
                      withSequence(
                        withTiming(-5, { duration: 150 }),
                        withTiming(0, { duration: 150 })
                      )
                    ) 
                  }
                ]
              }))
            ]}
          >
            {char}
          </Animated.Text>
        ))}
      </View>
    );
  }
  
  return (
    <Animated.Text style={[style, animationType !== 'typewriter' ? animatedStyle : {}]}>
      {displayedText}
    </Animated.Text>
  );
};

export default AnimatedText;