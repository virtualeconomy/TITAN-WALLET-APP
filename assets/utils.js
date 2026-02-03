import { Dimensions, StyleSheet } from 'react-native';
import { initialWindowMetrics } from 'react-native-safe-area-context';

export const screenHeight =
  1.05 * Dimensions.get('window').height -
  initialWindowMetrics.insets.top -
  initialWindowMetrics.insets.bottom;
export const screenWidth =
  Dimensions.get('window').width -
  initialWindowMetrics.insets.left -
  initialWindowMetrics.insets.right;
export const fontScale = screenHeight / 844;
export const typography = StyleSheet.create({
  title1: {
    color: '#FFFFFF',
    fontSize: fontScale * 18,
    fontFamily: 'Aeonik-Bold',
  },
  title2: {
    color: '#FFFFFF',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  title3: {
    color: '#989898',
    fontSize: fontScale * 12,
    fontFamily: 'Aeonik-Regular',
  },
});
