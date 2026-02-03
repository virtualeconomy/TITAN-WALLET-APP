import {
  Clipboard,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import React from 'react';
import { useDispatch } from 'react-redux';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import { addTimeout, countDown, showPopup } from '../redux/slices/popupSlice';

type InfoBoxProps = {
  text: string;
  copy?: string;
  // width?: number | string;
  copyMessage?: string;
  textSecondary?: string;
  ElemRight?: React.FC | null;
  styleView?: StyleProp<ViewStyle>;
  centered?: boolean;
  // height?: number | string;
};

const InfoBox = ({
  text,
  copy = text,
  copyMessage,
  textSecondary,
  centered = false,
  // width = '100%',
  styleView = null,
  ElemRight = () => {
    const dispatch = useDispatch();
    return (
      <TouchableOpacity
        onPress={() => {
          if (copyMessage) {
            dispatch(showPopup({ message: copyMessage, type: 'success' }));
            dispatch(addTimeout(setTimeout(() => dispatch(countDown()), 4000)));
          }
          Clipboard.setString(copy);
        }}>
        <Image
          defaultSource={require('@assets/pics/copyBlue.png')}
          source={require('@assets/pics/copyBlue.png')}
          style={styles.copyButton}
        />
      </TouchableOpacity>
    );
  },
}: // height = screenHeight * 0.08,
InfoBoxProps) => {
  const height = styleView === null ? screenHeight * 0.08 : 'auto';
  return (
    <View style={[styles.container, { height }, styleView]}>
      <View style={centered ? { alignItems: 'center' } : undefined}>
        {!!textSecondary && (
          <Text style={typography.title3}>{textSecondary}</Text>
        )}
        <Text style={styles.textInfo}>{text}</Text>
      </View>
      {ElemRight ? <ElemRight /> : undefined}
    </View>
  );
};

export default InfoBox;

const styles = StyleSheet.create({
  textInfo: {
    fontSize: fontScale * 14,
    color: '#FFFFFF',
    marginTop: '2%',
    fontFamily: 'Aeonik-Regular',
  },
  container: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    alignItems: 'center',
    marginTop: screenHeight * 0.015,
    width: '100%',
    height: screenHeight * 0.08,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: (screenWidth * 16) / 375,
  },
  copyButton: {
    height: screenHeight * 0.035,
    width: screenHeight * 0.035,
    resizeMode: 'contain',
  },
});
