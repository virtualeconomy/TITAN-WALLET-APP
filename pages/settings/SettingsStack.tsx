import React from 'react';
import {
  CardStyleInterpolators,
  createStackNavigator,
} from '@react-navigation/stack';

import Settings from '../settings/Settings';
import Security from '../settings/Security';
import AddressManagement from '../settings/AddressManagement';
import ChangePassword from '../settings/ChangePassword';
import SecurityLock from '../settings/SecurityLock';
import SessionTimeout from '../settings/SessionTimeout';
import Network from '../settings/Network';
import Languages from '../settings/Languages';
import Accounts from '../settings/Accounts';
import Node from './Node';
import AddAccount from './AddAccount';
import ImportFromKey from './ImportFromKey';
import AccountInfo from './AccountInfo';
import ChangeAccountName from './ChangeAccountName';
import SiteList from './SiteList';
import BrowserTab from '../tabBar/BrowserTab';

export type SettingsStackParamList = {
  Accounts: undefined;
  AccountInfo: { name: string; index: number; address: string };
  AddAccount: undefined;
  AddressManagement: undefined;
  ChangeAccountName: { index: number };
  ChangePassword: undefined;
  ImportFromKey: undefined;
  Languages: undefined;
  Network: undefined;
  Node: undefined;
  Register: undefined;
  Security: undefined;
  SecurityLock: undefined;
  SessionTimeout: undefined;
  Settings: undefined;
  SiteList: { type: 'favourites' | 'trusted' };
};

const Stack = createStackNavigator<SettingsStackParamList>();

const SettingsStack = () => {
  return (
    <Stack.Navigator
      id="SettingsStack"
      screenOptions={{
        headerShown: false,
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}>
      <Stack.Screen name="Settings" component={Settings} />
      <Stack.Screen name="Accounts" component={Accounts} />
      <Stack.Screen name="AccountInfo" component={AccountInfo} />
      <Stack.Screen name="AddAccount" component={AddAccount} />
      <Stack.Screen name="AddressManagement" component={AddressManagement} />
      <Stack.Screen name="ChangeAccountName" component={ChangeAccountName} />
      <Stack.Screen name="ChangePassword" component={ChangePassword} />
      <Stack.Screen name="ImportFromKey" component={ImportFromKey} />
      <Stack.Screen name="Languages" component={Languages} />
      <Stack.Screen name="Network" component={Network} />
      <Stack.Screen name="Node" component={Node} />
      <Stack.Screen name="Security" component={Security} />
      <Stack.Screen name="SecurityLock" component={SecurityLock} />
      <Stack.Screen name="SessionTimeout" component={SessionTimeout} />
      <Stack.Screen name="SiteList" component={SiteList} />
    </Stack.Navigator>
  );
};

export default SettingsStack;
