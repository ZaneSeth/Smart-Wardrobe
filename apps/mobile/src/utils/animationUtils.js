import { Platform } from "react-native";

/**
 * Animation utility to safely handle native driver usage
 * Prevents the "useNativeDriver not supported" warning
 */

// Check if native animation is supported
export const isNativeAnimationSupported = () => {
  // Native driver is not supported on web
  if (Platform.OS === "web") {
    return false;
  }

  // In Expo Go or development builds, some native features might not be available
  // You can add more specific checks here based on your environment
  return true;
};

/**
 * Get safe animation config for React Native Animated API
 * (Note: This is for the basic RN Animated API, not react-native-reanimated)
 */
export const getSafeAnimationConfig = (config = {}) => {
  return {
    ...config,
    useNativeDriver:
      isNativeAnimationSupported() && config.useNativeDriver !== false,
  };
};

/**
 * Safe timing animation
 * Usage: Animated.timing(value, getSafeTimingConfig({ toValue: 1, duration: 300 }))
 */
export const getSafeTimingConfig = (config) => {
  return getSafeAnimationConfig(config);
};

/**
 * Safe spring animation
 * Usage: Animated.spring(value, getSafeSpringConfig({ toValue: 1 }))
 */
export const getSafeSpringConfig = (config) => {
  return getSafeAnimationConfig(config);
};

/**
 * Platform-aware animation settings for react-native-reanimated
 * Most react-native-reanimated animations should work fine, but this helps
 * with any edge cases
 */
export const getReanimatedConfig = () => {
  if (Platform.OS === "web") {
    return {
      // Web-specific configuration if needed
      reduceMotion: "system", // Respect system motion preferences
    };
  }

  return {
    // Native platform configuration
  };
};

/**
 * Console warning helper for animation debugging
 */
export const logAnimationWarning = (componentName, animationType) => {
  if (process.env.NODE_ENV === "development") {
    console.warn(
      `[${componentName}] Animation Warning: ${animationType} may not work properly on ${Platform.OS}. ` +
        `Consider using react-native-reanimated for better cross-platform support.`,
    );
  }
};

// Export platform detection for components
export { Platform };
