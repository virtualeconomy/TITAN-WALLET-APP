import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import {
  CardStyleInterpolators,
  createStackNavigator,
} from '@react-navigation/stack';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PersistGate } from 'redux-persist/integration/react';
import { enableScreens } from 'react-native-screens';

import { Wallet } from './js-vsys/src/account';

import AccCreated from './pages/registration/AccCreated';
import ConfirmSeed from './pages/registration/ConfirmSeed';
import CreateAccount from './pages/registration/CreateAccount';
import Register from './pages/registration/Register';
import SeedPhrase from './pages/registration/SeedPhrase';
import { Provider } from 'react-redux';
import store, { persistor } from './redux/store';
import ImportWallet from './pages/registration/ImportWallet';
import Splash from './pages/main/Splash';
import Main from './pages/main/Main';
import Unlock from './pages/registration/Unlock';
import BrowserTab from './pages/tabBar/BrowserTab';
import Onboarding from './pages/registration/Onboarding';
import Popup from '@components/Popup';

enableScreens();

export type RootStackParamList = {
  Register: undefined;
  CreateAcc: undefined;
  Seed: {
    wallet: Wallet;
    accountName: string;
  };
  ConfirmSeed: { wallet: Wallet; accountName: string };
  AccCreated: undefined;
  ImportWallet: undefined;
  Main?: { screen: string };
  Splash: undefined;
  Unlock: undefined;
  BrowserTab: { url: string };
  Onboarding: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const App = () => {
  const headerOptions = {
    headerBackTitleVisible: false,
    headerTintColor: 'white',
    headerTransparent: true,
    headerTitle: '',
  };

  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <SafeAreaProvider>
          <Popup />
          <NavigationContainer theme={DarkTheme}>
            <Stack.Navigator
              screenOptions={{
                cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
              }}>
              <Stack.Screen
                name="Splash"
                component={Splash}
                options={{
                  headerShown: false,
                  cardStyleInterpolator:
                    CardStyleInterpolators.forFadeFromBottomAndroid,
                }}
              />
              <Stack.Screen
                name="Onboarding"
                component={Onboarding}
                options={{
                  headerShown: false,
                  cardStyleInterpolator:
                    CardStyleInterpolators.forFadeFromBottomAndroid,
                }}
              />
              <Stack.Screen
                name="Register"
                component={Register}
                options={{
                  headerShown: false,
                  gestureEnabled: false,
                  cardStyleInterpolator:
                    CardStyleInterpolators.forFadeFromBottomAndroid,
                }}
              />
              <Stack.Screen
                name="CreateAcc"
                component={CreateAccount}
                options={headerOptions}
              />
              <Stack.Screen
                name="Seed"
                component={SeedPhrase}
                options={headerOptions}
              />
              <Stack.Screen
                name="ConfirmSeed"
                component={ConfirmSeed}
                options={headerOptions}
              />
              <Stack.Screen
                name="AccCreated"
                component={AccCreated}
                options={{
                  headerShown: false,
                  cardStyleInterpolator:
                    CardStyleInterpolators.forFadeFromBottomAndroid,
                }}
              />
              <Stack.Screen
                name="ImportWallet"
                component={ImportWallet}
                options={headerOptions}
              />
              <Stack.Screen
                name="Main"
                component={Main}
                options={{
                  headerShown: false,
                  gestureEnabled: false,
                  cardStyleInterpolator:
                    CardStyleInterpolators.forFadeFromBottomAndroid,
                }}
              />
              <Stack.Screen
                name="Unlock"
                component={Unlock}
                options={{
                  headerShown: false,
                  gestureEnabled: false,
                  cardStyleInterpolator:
                    CardStyleInterpolators.forFadeFromBottomAndroid,
                }}
              />
              <Stack.Screen
                name="BrowserTab"
                component={BrowserTab}
                options={{
                  headerShown: false,
                  cardStyleInterpolator:
                    CardStyleInterpolators.forFadeFromCenter,
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
};

export default App;