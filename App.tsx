/**
 * Minimal repro: @react-navigation/stack InteractionManager `import *` + metroImportAll.
 * @format
 */

import 'react-native-gesture-handler';
import * as React from 'react';
import {Alert, Button, StyleSheet, Text, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';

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

function ScreenB() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Screen B</Text>
      <Button
        title="Press me (interactive?)"
        onPress={() => Alert.alert('Screen B button pressed')}
      />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="ScreenA" component={ScreenA} />
        <Stack.Screen name="ScreenB" component={ScreenB} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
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
