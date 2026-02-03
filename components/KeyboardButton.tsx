import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import UndoSVG from '@assets/pics/Undo.svg';

interface IProps {
  text: string;
  type: 'primary' | 'secondary';
  del?: boolean;
  onPress: (val: string) => void;
}
const KeyboardButton = ({ text, type, del = false, onPress }: IProps) => {
  const [pressed, setPressed] = useState(false);
  const color = type === 'primary' ? '#252525' : '#01A0C7';
  return (
    <TouchableOpacity
      style={[
        styles.buttonText,
        { backgroundColor: `${pressed ? color : 'transparent'}` },
      ]}
      onPressIn={() => {
        setPressed(true);
      }}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        if (del) onPress('del');
        else onPress(text);
      }}>
      {del ? <UndoSVG /> : <Text style={styles.textNumber}>{text}</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonText: {
    width: 114,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },
  textNumber: {
    color: 'white',
    paddingVertical: 8,
    fontWeight: '700',
    fontSize: 24,
    textAlign: 'center',
  },
});
export default React.memo(KeyboardButton);
