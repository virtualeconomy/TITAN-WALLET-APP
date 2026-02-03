import {
  BackHandler,
  FlatList,
  Image,
  ImageProps,
  ImageSourcePropType,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useDispatch } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';

import { fontScale, screenHeight, screenWidth } from '@assets/utils';
import Button from '@components/Button';
import { setFirstLoad } from '../../redux/slices/onLoadSlice';
import { RootStackParamList } from '../../App';

const items = [
  {
    text: 'Never Reveal Your identity',
    textSecondary:
      'We will never access any of your data or funds. All information is directly from the blockchain.',
    imagePath: require('@assets/pics/onboarding0.png'),
  },
  {
    text: 'Home for your NFTs',
    textSecondary:
      'All your NFTs will be safe and secure inside your wallet gallery.',
    imagePath: require('@assets/pics/onboarding1.png'),
  },
  {
    text: 'Stake your tokens',
    textSecondary:
      'Lease and Stake your VSYS Coins to earn from our partner Supernodes with one click.',
    imagePath: require('@assets/pics/onboarding2.png'),
  },
  {
    text: 'Browse the web',
    textSecondary: 'Use our browser to explore decentrilized web',
    imagePath: require('@assets/pics/browserFunnyPic.png'),
  },
];

const OnboardingItem = (props: {
  index: number;
  item: {
    text: string;
    textSecondary: string;
    imagePath: ImageSourcePropType;
  };
}) => (
  <View style={styles.container}>
    <Image source={props.item.imagePath} style={styles.image} />
    <Text style={styles.text}>{props.item.text}</Text>
    <Text style={styles.textSecondary}>{props.item.textSecondary}</Text>
  </View>
);

const Onboarding = (
  props: StackScreenProps<RootStackParamList, 'Onboarding'>
) => {
  const [finished, setFinished] = useState(false);
  const dispatch = useDispatch();

  const continueToAuth = () => {
    dispatch(setFirstLoad(false));
    props.navigation.navigate('Register');
    return true;
  };

  const shared = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withTiming(shared.value * 32, {
          easing: Easing.inOut(Easing.linear),
        }),
      },
    ],
  }));

  useEffect(() => {
    const backButtonListener = BackHandler.addEventListener(
      'hardwareBackPress',
      continueToAuth
    );
    return () => backButtonListener.remove();
  });

  return (
    <View style={styles.containerMain}>
      <FlatList
        data={items}
        renderItem={OnboardingItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => index.toString()}
        onScroll={(e) => {
          const offsetX =
            e.nativeEvent.contentOffset.x /
            e.nativeEvent.layoutMeasurement.width;
          shared.value = offsetX;
          setFinished(Math.round(offsetX) === items.length - 1);
        }}
      />
      <View style={styles.bottomContainer}>
        <View style={styles.indicatorContainer}>
          {items.map((_, index) => (
            <View style={styles.dot} key={index} />
          ))}
          <Animated.View style={[styles.indicator, animatedStyle]} />
        </View>
        <Button onPress={continueToAuth}>
          {finished ? 'Continue' : 'Skip'}
        </Button>
      </View>
    </View>
  );
};

export default Onboarding;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    paddingVertical: '20%',
    alignItems: 'center',
  },
  container: {
    width: screenWidth,
    paddingHorizontal: '10%',
    alignItems: 'center',
  },
  text: {
    fontFamily: 'Aeonik-Regular',
    fontSize: fontScale * 34,
    color: '#FFFFFF',
    width: '70%',
    marginTop: '10%',
    textAlign: 'center',
  },
  textSecondary: {
    fontFamily: 'Aeonik-Regular',
    fontSize: fontScale * 18,
    color: '#FFFFFF',
    marginTop: '7%',
    textAlign: 'center',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: '5%',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: screenHeight * 0.15,
  },
  indicatorContainer: { flexDirection: 'row' },
  dot: {
    height: 8,
    width: 8,
    borderRadius: 8,
    backgroundColor: '#383838',
    marginHorizontal: 12,
  },
  indicator: {
    height: 8,
    width: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    position: 'absolute',
  },
  image: {
    height: screenHeight * 0.4,
    width: screenHeight * 0.4,
    resizeMode: 'contain',
  },
});
