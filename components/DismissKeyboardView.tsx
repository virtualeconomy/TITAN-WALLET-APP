import { Keyboard, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import React from 'react';

const DismissKeyboardView = (props: { children?: React.ReactNode }) => {
  return (
    <TouchableWithoutFeedback
      style={styles.container}
      onPress={() => Keyboard.dismiss()}>
      {props.children}
    </TouchableWithoutFeedback>
  );
};

export default DismissKeyboardView;

const styles = StyleSheet.create({
  container: {
    height: '100%',
    width: '100%',
  },
});
