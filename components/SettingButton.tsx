import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';

import { screenHeight, screenWidth, typography } from '@assets/utils';

type SettingButtonProps = {
  label: string;
  onClick: () => void;
  description?: string;
  height?: number;
  ElemRight?: React.FC | null;
};

const SettingButton = ({
  label,
  onClick,
  description,
  height,
  ElemRight = () => {
    return (
      <Image
        style={styles.caretRight}
        source={require('@assets/pics/caretRight.png')}
      />
    );
  },
}: SettingButtonProps) => {
  return (
    <TouchableOpacity
      style={[styles.container, { height: height ?? screenHeight * 0.08 }]}
      onPress={onClick}>
      <View>
        <Text style={typography.title2}>{label}</Text>
        {description ? (
          <Text style={typography.title3}>{description}</Text>
        ) : undefined}
      </View>
      {ElemRight ? <ElemRight /> : undefined}
    </TouchableOpacity>
  );
};

export default SettingButton;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    paddingHorizontal: (screenWidth * 16) / 375,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    marginTop: screenHeight * 0.02,
  },
  caretRight: {
    height: '40%',
    width: '10%',
    resizeMode: 'contain',
  },
});
