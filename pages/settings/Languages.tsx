import { StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';

import BackButtonLabel from '@components/BackButtonLabel';
import { screenHeight } from '@assets/utils';
import SelectButton from '@components/SelectButton';
import { SettingsStackParamList } from './SettingsStack';

const Languages = (
  props: StackScreenProps<SettingsStackParamList, 'Languages'>
) => {
  const [indexSelected, setIndexSelected] = useState(0);
  return (
    <View style={styles.containerMain}>
      <BackButtonLabel
        navigation={props.navigation}
        label={'Set Default Language'}
      />
      <View style={styles.container}>
        <SelectButton
          text={'English'}
          textSecondary={'US Language'}
          isSelected={indexSelected === 0}
          onClick={() => setIndexSelected(0)}
        />
      </View>
    </View>
  );
};

export default Languages;

const styles = StyleSheet.create({
  containerMain: {
    paddingVertical: screenHeight * 0.05,
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  container: {
    marginTop: screenHeight * 0.03,
  },
});
