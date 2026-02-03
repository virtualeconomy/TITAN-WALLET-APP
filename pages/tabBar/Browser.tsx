import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  ImageSourcePropType,
  View,
  ImageBackground,
  FlatList,
} from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { fontScale, screenHeight, screenWidth } from '@assets/utils';
import SearchBar from '@components/SearchBar';
import { TabBarParamList } from './TabBar';
import DismissKeyboardView from '@components/DismissKeyboardView';
import LineBreak from '@components/LineBreak';

const items = [
  {
    text: 'Introduction to Non-Fungible Token',
    imagePath: require('@assets/pics/nft.png'),
  },
  {
    text: 'VSYS: The Coin of V Systems',
    imagePath: require('@assets/pics/vsys.png'),
  },
  {
    text: 'Introduction to SuperNodes',
    imagePath: require('@assets/pics/supernodes.png'),
  },
  { text: 'Explorer Search', imagePath: require('@assets/pics/explorer.png') },
];

const Browser = (props: BottomTabScreenProps<TabBarParamList, 'Browser'>) => {
  const [searchText, setSearchText] = useState('');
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
  const renderImage = (props: {
    index: number;
    item: {
      text: string;
      imagePath: ImageSourcePropType;
    };
  }) => {
    return (
      <View style={styles.containerImage}>
        <Image source={props.item.imagePath} style={styles.imgBrowser} />
        <Text style={styles.textImage}>{props.item.text}</Text>
      </View>
    );
  };

  return (
    <DismissKeyboardView>
      {/* <> */}
      <SafeAreaView style={styles.containerMain}>
        <SearchBar
          navigation={props.navigation.getParent()}
          searchText={searchText}
          setSearchText={setSearchText}
          onEnter={() =>
            props.navigation
              .getParent()
              ?.navigate('BrowserTab', { url: searchText.trim() })
          }
        />
        <View style={{ paddingHorizontal: '5%', paddingTop: '5%' }}>
          <Text style={styles.text}>Suggested</Text>
          <TouchableOpacity
            style={{ width: '20%', alignItems: 'center' }}
            onPress={() =>
              props.navigation.getParent()?.navigate('BrowserTab', {
                url: 'https://w3b.codedsolution.xyz',
              })
            }>
            <Image
              style={styles.suggested}
              source={require('@assets/pics/w3b-logo.jpg')}
            />
            <Text style={styles.textSuggested}>W3B</Text>
          </TouchableOpacity>
        </View>
        <LineBreak />
        <View style={styles.container}>
          <Image
            style={styles.image}
            source={require('@assets/pics/browserFunnyPic.png')}
          />
          <Text style={styles.text}>Type a URL or seach the web</Text>
        </View>
        {/* <ImageBackground
              source={require('@assets/pics/bgunlock.png')}
              resizeMode="cover"
              style={styles.container}>
              <View>
                <Image
                  style={styles.image}
                  source={require('@assets/pics/titanLogo.png')}
                />
              </View>
              <View style={styles.containerCarousel}>
                <FlatList
                  data={items}
                  renderItem={renderImage}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item, index) => index.toString()}
                  onScroll={(e) => {
                    const offsetX =
                      e.nativeEvent.contentOffset.x /
                      e.nativeEvent.layoutMeasurement.width;
                    shared.value = offsetX;
                  }}
                />
              </View>
              <View style={styles.indicatorContainer}>
                {items.map((_, index) => (
                  <View style={styles.dot} key={index} />
                ))}
                <Animated.View style={[styles.indicator, animatedStyle]} />
              </View> */}
        {/* <Text style={styles.text}>Type a URL or seach the web</Text> */}
        {/* <View style={{ marginHorizontal: 30 }}>
                <Text style={styles.disclosureText}>Disclosure</Text>
                <Text style={styles.description}>
                  Information provided regarding any aApp or NFT is for
                  informational purposes only and is not intended to be a
                  recommendation to purchase or sell a particular digital asset.
                </Text>
              </View>
            </ImageBackground> */}
        <View style={{ marginHorizontal: 30 }}>
          <Text style={styles.disclosureText}>Disclosure</Text>
          <Text style={styles.description}>
            Information provided regarding any aApp or NFT is for informational
            purposes only and is not intended to be a recommendation to purchase
            or sell a particular digital asset.
          </Text>
        </View>
      </SafeAreaView>
      {/* </> */}
    </DismissKeyboardView>
  );
};

export default Browser;

const styles = StyleSheet.create({
  containerMain: {
    // height: '120%',
    flex: 1,
    backgroundColor: '#1C1C1C',
  },
  container: {
    alignItems: 'center',
    // marginTop: 60,
    justifyContent: 'center',
    // flex: 1,
    height: screenHeight * 0.35,
  },
  text: {
    fontFamily: 'Aeonik-Regular',
    fontSize: 18 * fontScale,
    color: '#868686',
  },
  image: {
    height: screenHeight * 0.25,
    aspectRatio: 10,
    resizeMode: 'contain',
    marginBottom: '5%',
  },
  suggested: {
    height: screenWidth * 0.2,
    aspectRatio: 1,
    resizeMode: 'contain',
    borderRadius: 8,
    marginTop: '20%',
  },
  textSuggested: {
    fontFamily: 'Aeonik-Regular',
    fontSize: 16 * fontScale,
    color: '#FFFFFF',
    marginTop: '5%',
  },
  containerImage: {
    alignItems: 'center',
    width: 280,
    paddingTop: 20,
    zIndex: 20,
  },
  containerCarousel: {
    width: 280,
    justifyContent: 'center',
    // minHeight: 342,
    borderRadius: 8,
    backgroundColor: '#2A2A2A',
  },

  imgBrowser: {
    height: screenHeight * 0.3,
    width: screenHeight * 0.3,
    resizeMode: 'contain',
  },
  textImage: {
    color: '#FFFFFF',
    paddingVertical: 20,
    fontSize: 12,
    paddingLeft: 20,
    alignSelf: 'flex-start',
  },
  indicatorContainer: { flexDirection: 'row', marginTop: 25 },
  dot: {
    height: 8,
    width: 8,
    borderRadius: 8,
    backgroundColor: '#383838',
    marginHorizontal: 12,
  },
  indicator: {
    height: 8,
    width: 16,
    borderRadius: 8,
    backgroundColor: '#D9D9D9',
    marginHorizontal: 12,
    position: 'absolute',
  },
  disclosureText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
    marginTop: 28,
  },
  description: {
    color: '#FFFFFF',
  },
});
