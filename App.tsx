/**
 * Shared app for iOS (Metro) and web (Vite + react-native-web).
 * @format
 */

import 'react-native-gesture-handler';
import * as React from 'react';
import {Alert, Button, StyleSheet, Text, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';

type RootStackParamList = {
  ScreenA: undefined;
  ScreenB: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

function ScreenA({
  navigation,
}: {
  navigation: {navigate: (name: 'ScreenB') => void};
}) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Screen A</Text>
      <Button
        title="Push Screen B"
        onPress={() => navigation.navigate('ScreenB')}
      />
    </View>
  );
}

function ScreenB({navigation}: {navigation: {goBack: () => void}}) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Screen B</Text>
      <Button
        title="Press me (interactive?)"
        onPress={() => Alert.alert('Screen B button pressed')}
      />
      <Button title="Go back" onPress={() => navigation.goBack()} />
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider style={styles.root}>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name="ScreenA" component={ScreenA} />
            <Stack.Screen name="ScreenB" component={ScreenB} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    height: '100%',
  },
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 16,
  },
  title: {
    fontSize: 22,
  },
});
