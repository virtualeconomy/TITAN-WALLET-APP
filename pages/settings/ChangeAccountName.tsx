import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useDispatch } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';

import Button from '@components/Button';
import { fontScale, screenHeight, screenWidth } from '@assets/utils';
import BackButtonLabel from '@components/BackButtonLabel';
import { SettingsStackParamList } from './SettingsStack';
import { changeAccountName } from '../../redux/slices/walletSlice';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { useInputReducer } from '@components/InputBox';

const ChangeAccountName = (
  props: StackScreenProps<SettingsStackParamList, 'ChangeAccountName'>
) => {
  const [accountName, accountNameDispatch] = useInputReducer();
  const dispatch = useDispatch();
  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <BackButtonLabel navigation={props.navigation} label={'Account name'} />
        <Text style={styles.label}>Account Name</Text>
        <InputBox
          state={accountName}
          dispatch={accountNameDispatch}
          placeholder={'Insert Account Name'}
        />
        <Button
          style={styles.button}
          onPress={() => {
            if (accountName.value.trim() !== '')
              dispatch(
                changeAccountName({
                  name: accountName.value,
                  index: props.route.params.index,
                })
              );
            props.navigation.navigate('Accounts');
          }}>
          Confirm
        </Button>
      </View>
    </DismissKeyboardView>
  );
};

export default ChangeAccountName;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    paddingVertical: screenHeight * 0.05,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  label: {
    fontSize: fontScale * 16,
    marginTop: screenHeight * 0.03,
    color: '#ffffff',
    fontFamily: 'Aeonik-Regular',
  },
  button: {
    alignSelf: 'center',
    position: 'absolute',
    bottom: '5%',
  },
});
