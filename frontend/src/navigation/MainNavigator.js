/**
 * MainNavigator.js — Main app navigation after auth
 * Home → CreateRoom → JoinRoom → Room (with tabs)
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import StyleConfig from '../styles/config';

import HomeScreen from '../screens/HomeScreen';
import GetStartedScreen from '../screens/GetStartedScreen';
import CreateRoomScreen from '../screens/CreateRoomScreen';
import JoinRoomScreen from '../screens/JoinRoomScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RoomTabNavigator from './RoomTabNavigator';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import AddSpendItemScreen from '../screens/AddSpendItemScreen';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import SettlementScreen from '../screens/SettlementScreen';
import RoomSettingsScreen from '../screens/RoomSettingsScreen';
import SuperAdminStyleEditor from '../screens/SuperAdminStyleEditor';

const Stack = createNativeStackNavigator();

const MainNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: StyleConfig.colors.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="GetStarted" component={GetStartedScreen} />
      <Stack.Screen name="CreateRoom" component={CreateRoomScreen} />
      <Stack.Screen name="JoinRoom" component={JoinRoomScreen} />
      <Stack.Screen name="RoomTabs" component={RoomTabNavigator} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
      <Stack.Screen name="AddSpendItem" component={AddSpendItemScreen} />
      <Stack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} />
      <Stack.Screen name="Settlement" component={SettlementScreen} />
      <Stack.Screen name="RoomSettings" component={RoomSettingsScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="StyleEditor" component={SuperAdminStyleEditor} />
    </Stack.Navigator>
  );
};

export default MainNavigator;
