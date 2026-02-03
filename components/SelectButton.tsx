import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';

import { screenHeight, screenWidth, typography } from '@assets/utils';

type SelectButtonProps = {
  text: string;
  textSecondary?: string;
  isSelected: boolean;
  onClick: () => void;
};

const SelectButton = (props: SelectButtonProps) => {
  return (
    <TouchableOpacity style={styles.container} onPress={props.onClick}>
      <View>
        <Text style={typography.title2}>{props.text}</Text>
        {props.textSecondary ? (
          <Text style={typography.title3}>{props.textSecondary}</Text>
        ) : undefined}
      </View>
      {props.isSelected ? (
        <Image
          source={require('@assets/pics/checkmark.png')}
          style={styles.checkmark}
        />
      ) : null}
    </TouchableOpacity>
  );
};

export default SelectButton;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2A2A2A',
    width: '100%',
    height: screenHeight * 0.08,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: screenHeight * 0.015,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: screenWidth * 0.025,
  },
  checkmark: {
    height: screenHeight * 0.03,
    width: screenHeight * 0.03,
    resizeMode: 'contain',
  },
});
