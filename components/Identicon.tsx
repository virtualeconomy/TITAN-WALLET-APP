import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Avatar from './Avatar';

type IdenticonProps = {
  style?: StyleProp<ViewStyle>;
  value: string;
  size?: number;
  config?: object;
};

const Identicon = (props: IdenticonProps) => {

  return (
    <View
      style={
        props.style ?? {
          padding: 0,
          borderRadius: 50,
          overflow: 'hidden',
        }
      }>
      <Avatar value={props.value} size={props.size ?? 45} />
    </View>
  );
};

export const identiconConfig = {
  hues: [190],
  lightness: {
    color: [0.15, 0.56],
    grayscale: [0.15, 0.71],
  },
  saturation: {
    color: 1.0,
    grayscale: 1.0,
  },
  backColor: '#0000',
  replaceMode: 'observe',
};

export default React.memo(Identicon);
