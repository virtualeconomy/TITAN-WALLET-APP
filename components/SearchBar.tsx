import {
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  Text,
  Clipboard,
  Keyboard,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useRef, useState } from 'react';
import WebView from 'react-native-webview';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { screenHeight, screenWidth, typography } from '@assets/utils';
import ThreeDotsSVG from '@assets/pics/threedots.svg';
import CopySVG from '@assets/pics/copy.svg';
import RefreshSVG from '@assets/pics/refresh.svg';
import FavouritesSVG from '@assets/pics/book.svg';
import BackButtonLabel from './BackButtonLabel';
import { MainStackParamList } from '../pages/main/Main';

type SearchBarProps = {
  browser?: React.RefObject<WebView>;
  searchText: string;
  setSearchText: React.Dispatch<React.SetStateAction<string>>;
  onEnter: () => void;
  navigation: StackNavigationProp<MainStackParamList, keyof MainStackParamList>;
};

const SearchBar = (props: SearchBarProps) => {
  const [open, setOpen] = useState(false);
  const [dropdownTop, setDropdownTop] = useState(0);
  const searchBarRef = useRef<View>(null);

  const shared = useSharedValue(0);
  const ANIMATION_DURATION = 300;
  const animatedStyle = useAnimatedStyle(() => ({
    height: withTiming(shared.value, {
      easing: Easing.inOut(Easing.circle),
      duration: ANIMATION_DURATION,
    }),
  }));

  const browser = props.browser;

  return (
    <View style={styles.containerMain} ref={searchBarRef} collapsable={false}>
      {browser && <BackButtonLabel label="" navigation={props.navigation} />}
      <TextInput
        selectTextOnFocus
        style={styles.searchBar}
        placeholder={'Search or enter a website'}
        placeholderTextColor={'#868686'}
        value={props.searchText}
        onChangeText={(text) => props.setSearchText(text)}
        onSubmitEditing={props.onEnter}
        autoCorrect={false}
        selectionColor={'#01A0C7'}
      />
      <TouchableOpacity
        onPress={() => {
          Keyboard.dismiss();
          searchBarRef.current?.measure((...props) => {
            setDropdownTop(props[5] + props[3]);
            setOpen(true);
            shared.value = browser ? screenHeight * 0.21 : screenHeight * 0.14;
          });
        }}>
        <ThreeDotsSVG width={screenWidth * 0.1} />
      </TouchableOpacity>
      <Modal
        visible={open}
        transparent
        onRequestClose={() => {
          shared.value = 0;
          setTimeout(() => setOpen(false), ANIMATION_DURATION);
        }}>
        <TouchableOpacity
          activeOpacity={1}
          style={styles.overlay}
          onPress={() => {
            shared.value = 0;
            setTimeout(() => setOpen(false), ANIMATION_DURATION);
          }}>
          <Animated.View
            style={[
              styles.container,
              animatedStyle,
              {
                overflow: 'hidden',
                marginTop: dropdownTop,
              },
            ]}>
            <TouchableOpacity
              style={styles.item}
              onPress={() => {
                Clipboard.setString(props.searchText);
                shared.value = 0;
                setTimeout(() => setOpen(false), ANIMATION_DURATION);
              }}>
              <Text style={typography.title2}>Copy Link</Text>
              <CopySVG color="#ffffff" />
            </TouchableOpacity>
            {browser && (
              <TouchableOpacity
                style={styles.item}
                onPress={() => {
                  browser!.current?.reload();
                  shared.value = 0;
                  setTimeout(() => setOpen(false), ANIMATION_DURATION);
                }}>
                <Text style={typography.title2}>Refresh</Text>
                <RefreshSVG color="#ffffff" />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.item}
              onPress={() => {
                props.navigation?.navigate('SiteList', { type: 'favourites' });
                shared.value = 0;
                setTimeout(() => setOpen(false), ANIMATION_DURATION);
              }}>
              <Text style={typography.title2}>Favourites</Text>
              <FavouritesSVG color="#ffffff" />
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default SearchBar;

const styles = StyleSheet.create({
  containerMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: '5%',
    paddingBottom: '6%',
    height: screenHeight * 0.08,
    paddingTop: screenHeight * 0.02,
    backgroundColor: '#222222',
    borderBottomColor: '#525252',
    borderBottomWidth: 2,
  },
  searchBar: {
    flex: 0.95,
    color: '#000000',
    backgroundColor: '#ffffff',
    height: screenHeight * 0.045,
    paddingHorizontal: '3%',
    paddingVertical: 0,
    borderRadius: 10,
    fontFamily: 'Aeonik-Regular',
  },
  overlay: {
    height: '100%',
    width: '100%',
  },
  item: {
    flexDirection: 'row',
    backgroundColor: '#252525',
    paddingHorizontal: (screenWidth * 16) / 375,
    justifyContent: 'space-between',
    alignItems: 'center',
    height: screenHeight * 0.07,
  },
  container: {
    width: screenWidth * 0.4,
    position: 'absolute',
    right: 0,
    backgroundColor: '#252525',
  },
});
