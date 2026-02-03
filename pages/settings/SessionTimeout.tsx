import { StyleSheet, View } from 'react-native';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';

import { screenHeight } from '@assets/utils';
import BackButtonLabel from '@components/BackButtonLabel';
import SelectButton from '@components/SelectButton';
import { setSessionTimeout } from '../../redux/slices/securitySlice';
import { RootState } from '../../redux/store';
import { SettingsStackParamList } from './SettingsStack';

const SessionTimeout = (
  props: StackScreenProps<SettingsStackParamList, 'SessionTimeout'>
) => {
  const timeout = useSelector(
    (state: RootState) => state.security.sessionTimeout
  );
  const dispatch = useDispatch();
  return (
    <View style={styles.containerMain}>
      <BackButtonLabel
        navigation={props.navigation}
        label={'Session Timeout'}
      />
      <View style={styles.container}>
        <SelectButton
          text={'No timeout'}
          isSelected={timeout === 0.05}
          onClick={() => dispatch(setSessionTimeout(0.05))}
        />
        <SelectButton
          text={'5 Minutes'}
          isSelected={timeout === 5}
          onClick={() => dispatch(setSessionTimeout(5))}
        />
        <SelectButton
          text={'10 Minutes'}
          isSelected={timeout === 10}
          onClick={() => dispatch(setSessionTimeout(10))}
        />
        <SelectButton
          text={'20 Minutes'}
          isSelected={timeout === 20}
          onClick={() => dispatch(setSessionTimeout(20))}
        />
        <SelectButton
          text={'40 Minutes'}
          isSelected={timeout === 40}
          onClick={() => dispatch(setSessionTimeout(40))}
        />
        <SelectButton
          text={'60 Minutes'}
          isSelected={timeout === 60}
          onClick={() => dispatch(setSessionTimeout(60))}
        />
      </View>
    </View>
  );
};

export default SessionTimeout;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    paddingVertical: screenHeight * 0.05,
    flex: 1,
  },
  container: {
    marginTop: screenHeight * 0.03,
  },
});
