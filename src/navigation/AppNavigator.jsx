import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';

import GameScreen from '../screens/GameScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import PlayerNameScreen from '../screens/PlayerNameScreen';
import ScenarioSelectionScreen from '../screens/ScenarioSelectionScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Onboarding"
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#1a0e0a' }
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="PlayerName" component={PlayerNameScreen} />
      <Stack.Screen name="ScenarioSelection" component={ScenarioSelectionScreen} />
      <Stack.Screen name="Game" component={GameScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;