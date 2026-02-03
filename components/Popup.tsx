import React, { useEffect } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import CircleSVG from '@assets/pics/circlemodal.svg';
import StopSVG from '@assets/pics/stopSign.svg';
import WarningSVG from '@assets/pics/circleWarning.svg';

import { screenHeight, screenWidth, typography } from '@assets/utils';
import { hidePopup } from '../redux/slices/popupSlice';
import { RootState } from '../redux/store';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const Popup = () => {
  const dispatch = useDispatch();
  const { showtime, message, type } = useSelector(
    (state: RootState) => state.popup
  );

  const ANIMATION_DURATION = 200;
  const shared = useSharedValue(0);
  const style = useAnimatedStyle(() => ({
    opacity: withTiming(shared.value, {
      duration: ANIMATION_DURATION,
    }),
  }));
  let timeout: NodeJS.Timeout;
  useEffect(() => {
    shared.value = showtime === 0 ? 0 : 1;
    if (showtime == 1)
      timeout = setTimeout(() => (shared.value = 0), 2000 - ANIMATION_DURATION);
  }, [showtime]);
  if (showtime > 0)
    return (
      <>
        <TouchableOpacity
          activeOpacity={0.5}
          style={styles.modalOverlay}
          onPress={() => {
            clearTimeout(timeout);
            shared.value = 0;
            setTimeout(() => dispatch(hidePopup()), ANIMATION_DURATION);
          }}>
          <Animated.View
            style={[
              { backgroundColor: '#25252570' },
              style,
              StyleSheet.absoluteFillObject,
            ]}
          />
        </TouchableOpacity>
        <Animated.View style={[styles.modalContainer, style]}>
          {/* <View style={styles.modalContainer}> */}
          <Animated.View style={[styles.modalBox, style]}>
            {type === 'success' ? (
              <CircleSVG />
            ) : type === 'error' ? (
              <StopSVG />
            ) : (
              <WarningSVG />
            )}
            <Text style={styles.textModal}>{message}</Text>
            {/* </View> */}
          </Animated.View>
        </Animated.View>
      </>
    );
  else return null;
};

export default Popup;

const styles = StyleSheet.create({
  modalOverlay: {
    position: 'absolute',
    height: screenHeight,
    width: screenWidth,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  modalContainer: {
    position: 'absolute',
    alignSelf: 'center',
    top: '30%',
    paddingVertical: 40,
    paddingHorizontal: 55,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F0F0F',
    zIndex: 3,
    borderRadius: 8,
    opacity: 1,
  },
  modalBox: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 140,
  },
  textModal: {
    fontWeight: '500',
    textAlign: 'center',
    paddingTop: 24,
    color: '#FFFFFF',
  },
});
