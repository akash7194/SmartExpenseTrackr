import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import Dashboard from '../screens/Dashboard';
import AddExpense from '../screens/AddExpense';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Dashboard" component={Dashboard} />
        <Stack.Screen name="AddExpense" component={AddExpense} options={{ title: 'Add New' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}