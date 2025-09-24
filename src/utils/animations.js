import { Easing, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

// Animation presets for various UI elements
export const animations = {
  // Fade in animation
  fadeIn: (duration = 500, delay = 0) => {
    return withDelay(
      delay,
      withTiming(1, { 
        duration, 
        easing: Easing.out(Easing.cubic) 
      })
    );
  },
  
  // Fade out animation
  fadeOut: (duration = 500, delay = 0) => {
    return withDelay(
      delay,
      withTiming(0, { 
        duration, 
        easing: Easing.out(Easing.cubic) 
      })
    );
  },
  
  // Scale up animation
  scaleUp: (targetScale = 1, duration = 500, delay = 0, useSpring = false) => {
    if (useSpring) {
      return withDelay(
        delay,
        withSpring(targetScale, { 
          damping: 12, 
          stiffness: 90 
        })
      );
    }
    
    return withDelay(
      delay,
      withTiming(targetScale, { 
        duration, 
        easing: Easing.out(Easing.cubic) 
      })
    );
  },
  
  // Scale down animation
  scaleDown: (targetScale = 0.9, duration = 500, delay = 0) => {
    return withDelay(
      delay,
      withTiming(targetScale, { 
        duration, 
        easing: Easing.out(Easing.cubic) 
      })
    );
  },
  
  // Slide in animation
  slideIn: (direction = 'right', distance = 20, duration = 500, delay = 0) => {
    let initialValue;
    
    switch (direction) {
      case 'left':
        initialValue = -distance;
        break;
      case 'right':
        initialValue = distance;
        break;
      case 'up':
        initialValue = -distance;
        break;
      case 'down':
        initialValue = distance;
        break;
      default:
        initialValue = distance;
    }
    
    return withDelay(
      delay,
      withTiming(0, { 
        duration, 
        easing: Easing.out(Easing.cubic) 
      })
    );
  },
  
  // Pulse animation
  pulse: (minScale = 0.95, maxScale = 1.05, duration = 1000, delay = 0) => {
    return withDelay(
      delay,
      withSequence(
        withTiming(maxScale, { 
          duration: duration / 2, 
          easing: Easing.out(Easing.sin) 
        }),
        withTiming(minScale, { 
          duration: duration / 2, 
          easing: Easing.in(Easing.sin) 
        })
      )
    );
  },
  
  // Shimmer animation for background effects
  shimmer: (minOpacity = 0.7, maxOpacity = 1, duration = 3000, delay = 0) => {
    return withDelay(
      delay,
      withSequence(
        withTiming(1, { 
          duration, 
          easing: Easing.inOut(Easing.sin) 
        }),
        withTiming(0, { 
          duration, 
          easing: Easing.inOut(Easing.sin) 
        })
      )
    );
  },
  
  // Staggered animation for lists
  staggered: (animations, staggerDelay = 100, initialDelay = 0) => {
    return animations.map((animation, index) => {
      return withDelay(
        initialDelay + index * staggerDelay,
        animation
      );
    });
  },
  
  // Door opening animation
  doorOpen: (duration = 1200, delay = 0) => {
    return withDelay(
      delay,
      withTiming(1, { 
        duration, 
        easing: Easing.out(Easing.cubic) 
      })
    );
  },
  
  // Magical particle effect
  magicalParticles: (
    particleArray, 
    options = { 
      duration: 1000, 
      maxDistance: 200, 
      maxScale: 1, 
      staggerDelay: 50 
    }
  ) => {
    const { duration, maxDistance, maxScale, staggerDelay } = options;
    
    return particleArray.map((particle, index) => {
      return {
        opacity: withSequence(
          withDelay(index * staggerDelay, withTiming(1, { duration: 200 })),
          withDelay(duration - 500, withTiming(0, { duration: 300 }))
        ),
        scale: withDelay(
          index * staggerDelay, 
          withTiming(Math.random() * maxScale, { duration })
        ),
        translateX: withDelay(
          index * staggerDelay, 
          withTiming((Math.random() - 0.5) * maxDistance, { duration })
        ),
        translateY: withDelay(
          index * staggerDelay, 
          withTiming((Math.random() - 0.5) * maxDistance, { duration })
        ),
      };
    });
  },
  
  // Page transition animation
  pageTransition: {
    in: (direction = 'right', duration = 500) => {
      return {
        opacity: withTiming(1, { duration }),
        translateX: withTiming(0, { 
          duration, 
          easing: Easing.out(Easing.cubic) 
        }),
      };
    },
    out: (direction = 'left', duration = 500) => {
      return {
        opacity: withTiming(0, { duration }),
        translateX: withTiming(direction === 'left' ? -100 : 100, { 
          duration, 
          easing: Easing.in(Easing.cubic) 
        }),
      };
    },
  },
};

export default animations;