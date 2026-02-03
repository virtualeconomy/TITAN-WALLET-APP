import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  ViewStyle,
} from 'react-native';

import { fontScale, screenHeight, screenWidth } from '@assets/utils';

const Button = ({
  type = 'primary',
  ...props
}: TouchableOpacityProps & { type?: 'primary' | 'secondary' | 'outline' }) => {
  let buttonStyle, textStyle;
  if (type === 'primary') {
    buttonStyle = styles.buttonPrimary;
    textStyle = styles.textPrimary;
  } else if (type === 'secondary') {
    buttonStyle = styles.buttonSecondary;
    textStyle = styles.textSecondary;
  } else if (type === 'outline') {
    buttonStyle = styles.buttonOutline;
    textStyle = styles.textOutline;
  }

  return (
    <TouchableOpacity
      {...props}
      style={[
        props.disabled ? styles.buttonDisabled : buttonStyle,
        props.style,
      ]}
      onPress={props.onPress}
      disabled={props.disabled}>
      {typeof props.children === 'string' ? (
        <Text style={props.disabled ? styles.textDisabled : textStyle}>
          {props.children}
        </Text>
      ) : (
        props.children
      )}
    </TouchableOpacity>
  );
};

const buttonBaseStyles: ViewStyle = {
  height: screenHeight * 0.07,
  width: screenWidth * 0.85,
  borderRadius: screenHeight * 0.4,
  justifyContent: 'center',
  alignItems: 'center',
};

const styles = StyleSheet.create({
  buttonPrimary: {
    ...buttonBaseStyles,
    backgroundColor: '#01A0C7',
  },
  buttonSecondary: {
    ...buttonBaseStyles,
    backgroundColor: '#2E2E2E',
  },
  buttonDisabled: {
    ...buttonBaseStyles,
    backgroundColor: '#252525',
  },
  buttonOutline: {
    borderColor: '#01A0C7',
    borderWidth: 2,
    backgroundColor: '#1C1C1C',
    ...buttonBaseStyles,
  },
  textPrimary: {
    color: 'white',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  textSecondary: {
    color: '#989898',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  textDisabled: {
    color: '#868686',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  textOutline: {
    color: '#00A9CF',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
});

export default React.memo(Button);
