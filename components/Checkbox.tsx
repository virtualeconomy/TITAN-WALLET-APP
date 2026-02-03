import React, { useState } from 'react';
import {
  Image,
  ImageStyle,
  StyleProp,
  TouchableWithoutFeedback,
} from 'react-native';

type CheckboxProps = {
  onPress: () => void;
  style?: StyleProp<ImageStyle>;
  value: boolean;
};

const Checkbox = (props: CheckboxProps) => {
  const [checked, setChecked] = useState(false);
  return (
    <TouchableWithoutFeedback
      onPress={() => {
        props.onPress();
        setChecked(props.value);
      }}>
      {checked ? (
        <Image
          source={require('@assets/pics/checkboxChecked.png')}
          style={props.style}
        />
      ) : (
        <Image
          source={require('@assets/pics/checkboxUnchecked.png')}
          style={props.style}
        />
      )}
    </TouchableWithoutFeedback>
  );
};

export default Checkbox;
