import { StyleSheet, View } from 'react-native';
import React, { useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useDispatch } from 'react-redux';

import BackButtonLabel from '@components/BackButtonLabel';
import SelectButton from '@components/SelectButton';
import { screenHeight } from '@assets/utils';
import store from '../../redux/store';
import { setChainType } from '../../redux/slices/chainSlice';
import { SettingsStackParamList } from './SettingsStack';

const Network = (
  props: StackScreenProps<SettingsStackParamList, 'Network'>
) => {
  const [indexSelected, setIndexSelected] = useState(
    store.getState().chain.type === 'M' ? 0 : 1
  );
  const dispatch = useDispatch();
  return (
    <View style={styles.containerMain}>
      <BackButtonLabel
        navigation={props.navigation}
        label={'Set Default Network'}
      />
      <View style={styles.container}>
        <SelectButton
          text={'Manifest Network'}
          textSecondary={'V SYSTEMS Manifest Network'}
          isSelected={indexSelected === 0}
          onClick={() => {
            if (store.getState().chain.type === 'T') {
              props.navigation
                .getParent()
                ?.navigate('Main', { screen: 'TabBar' });
              dispatch(setChainType('M'));
              setIndexSelected(0);
            }
          }}
        />
        <SelectButton
          text={'VELDINA Testnet Network'}
          textSecondary={'V SYSTEMS Developers Testnet Network'}
          isSelected={indexSelected === 1}
          onClick={() => {
            if (store.getState().chain.type === 'M') {
              props.navigation
                .getParent()
                ?.navigate('Main', { screen: 'TabBar' });
              dispatch(setChainType('T'));
              setIndexSelected(1);
            }
          }}
        />
      </View>
    </View>
  );
};

export default Network;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    flex: 1,
    paddingVertical: screenHeight * 0.05,
  },
  container: {
    marginTop: screenHeight * 0.03,
  },
});
