import React, { useCallback, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Lease from './Lease';
import History from './History';
import Browser from './Browser';
import { BackHandler, Image, StyleSheet, View } from 'react-native';
import TabBarItem from '@components/TabBarButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { screenHeight, screenWidth } from '@assets/utils';
import HomeStack from './HomeStack';
import { StackScreenProps } from '@react-navigation/stack';
import { MainStackParamList } from '../main/Main';
import Header from '@components/Header';
import NFTStack from './NFTStack';
import HomeSVG from '@assets/pics/home.svg';
import HistorySVG from '@assets/pics/history.svg';
import LeaseSVG from '@assets/pics/lease.svg';
import CollectionSVG from '@assets/pics/collection.svg';
import BrowserSVG from '@assets/pics/browser.svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

export type TabBarParamList = {
  Home: undefined;
  History: undefined;
  Lease: undefined;
  NFT: undefined;
  Browser: undefined;
};

const Tab = createBottomTabNavigator<TabBarParamList>();

const TabBar = (props: StackScreenProps<MainStackParamList, 'TabBar'>) => {
  const insets = useSafeAreaInsets();
  const bottomInset = insets.bottom === 0 ? screenHeight * 0.02 : insets.bottom;
  const offset = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: offset.value }],
    };
  });

  useEffect(() => {
    const routes = props.navigation.getState().routes;
    const currentTab = routes[routes.length - 1].state?.index;
    if (currentTab !== undefined)
      offset.value = withSpring(currentTab * screenWidth * 0.2, {
        damping: 15,
        stiffness: 100,
      });
  }, [
    props.navigation.getState().routes[
      props.navigation.getState().routes.length - 1
    ].state?.index,
  ]);

  useEffect(() => {
    const backButtonListener = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        const routes = props.navigation.getState().routes;
        const currentChildScreen =
          routes[routes.length - 1].state?.routes[
            routes[routes.length - 1].state?.index ?? 0
          ].state?.index;
        const isOnChildScreen =
          currentChildScreen !== 0 && currentChildScreen !== undefined;
        //disable the back button if the user is on the root screen
        if (routes[routes.length - 1].name === 'TabBar' && !isOnChildScreen)
          return true;
        else return false;
      }
    );
    return () => backButtonListener.remove();
  });

  //to prevent the Header from rerendering
  const navigateToSettings = useCallback(
    () => props.navigation.getParent()?.navigate('SettingsStack'),
    []
  );

  return (
    <>
      <View
        //confirm it is not the browser tab (4)
        style={
          props.navigation.getState().routes[
            props.navigation.getState().routes.length - 1
          ].state?.index === 4 && { height: 0 }
        }>
        <Header onClick={navigateToSettings} />
      </View>
      <View style={styles.containerMain}>
        <Animated.View
          style={[
            styles.indicator,
            animatedStyle,
            {
              bottom: screenHeight * 0.05 + bottomInset,
            },
          ]}></Animated.View>
        <Tab.Navigator
          screenOptions={{
            tabBarStyle: {
              backgroundColor: '#222222',
              height: screenHeight * 0.05 + bottomInset,
              paddingBottom: bottomInset,
            },
            tabBarLabel: () => null,
            tabBarActiveTintColor: '#00A9CF',
            tabBarInactiveTintColor: '#8A8A8A',
            headerShown: false,
            tabBarButton: TabBarItem,
          }}>
          <Tab.Screen
            name="Home"
            component={HomeStack}
            options={{
              tabBarIcon: (props) => (
                <HomeSVG
                  color={props.focused ? '#00A9CF' : '#8A8A8A'}
                  style={styles.tabItem}
                />
              ),
            }}
          />
          <Tab.Screen
            name="History"
            component={History}
            options={{
              tabBarIcon: (props) => (
                <HistorySVG
                  color={props.focused ? '#00A9CF' : '#8A8A8A'}
                  style={styles.tabItem}
                />
              ),
            }}
          />
          <Tab.Screen
            name="Lease"
            component={Lease}
            options={{
              tabBarIcon: (props) => (
                <LeaseSVG
                  color={props.focused ? '#00A9CF' : '#8A8A8A'}
                  style={styles.tabItem}
                />
              ),
            }}
          />
          <Tab.Screen
            name="NFT"
            component={NFTStack}
            options={{
              tabBarIcon: (props) => (
                <CollectionSVG
                  color={props.focused ? '#00A9CF' : '#8A8A8A'}
                  style={styles.tabItem}
                />
              ),
            }}
          />
          <Tab.Screen
            name="Browser"
            component={Browser}
            options={{
              tabBarIcon: (props) => (
                <BrowserSVG
                  color={props.focused ? '#00A9CF' : '#8A8A8A'}
                  style={styles.tabItem}
                />
              ),
            }}
          />
        </Tab.Navigator>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  containerMain: {
    backgroundColor: '#222222',
    flex: 1,
  },
  tabItem: {
    width: '40%',
    height: screenHeight * 0.04,
    marginTop: screenHeight * 0.02,
    resizeMode: 'contain',
    justifyContent: 'center',
  },
  indicator: {
    width: '20%',
    backgroundColor: '#01A0C7',
    height: 3,
    position: 'absolute',
    zIndex: 1,
  },
});

export default TabBar;
