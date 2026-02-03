import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

import { fontScale, screenHeight } from '@assets/utils';
import BackButtonLabel from '@components/BackButtonLabel';
import Button from '@components/Button';
import { setURL } from '../../redux/slices/chainSlice';
import { RootState } from '../../redux/store';
import { SettingsStackParamList } from './SettingsStack';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';

const Node = (props: StackScreenProps<SettingsStackParamList, 'Node'>) => {
  const [nodeURL, nodeURLDispatch] = useInputReducer();
  const dispatch = useDispatch();
  const url = useSelector((state: RootState) =>
    state.chain.type === 'M' ? state.chain.urlMainnet : state.chain.urlTestnet
  );
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <BackButtonLabel navigation={props.navigation} label={'Nodes'} />
        <Text style={styles.label}>Set Default Node URL</Text>
        <InputBox
          placeholder={url}
          state={nodeURL}
          dispatch={nodeURLDispatch}
        />
        <Button
          style={styles.button}
          onPress={async () => {
            try {
              const response = await fetch(
                nodeURL + '/addresses/balance/' + account.addr.data
              );
              const info = await response.json();
              if (info.address === account.addr.data) {
                dispatch(setURL(nodeURL));
                props.navigation.goBack();
              } else
                nodeURLDispatch({
                  type: InputActions.SET_ERROR,
                  payload: 'This URL is invalid. Please, try again.',
                });
            } catch {
              nodeURLDispatch({
                type: InputActions.SET_ERROR,
                payload: 'This URL is invalid. Please, try again.',
              });
            }
          }}>
          Confirm
        </Button>
      </View>
    </DismissKeyboardView>
  );
};

export default Node;

const styles = StyleSheet.create({
  containerMain: {
    paddingHorizontal: 16,
    paddingVertical: screenHeight * 0.05,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  label: {
    fontSize: fontScale * 18,
    marginTop: screenHeight * 0.03,
    color: '#ffffff',
    fontFamily: 'Aeonik-Regular',
  },
  textInputBox: {
    marginTop: screenHeight * 0.015,
    flexDirection: 'row',
    height: screenHeight * 0.08,
    paddingHorizontal: screenHeight * 0.02,
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  button: {
    alignSelf: 'center',
    marginTop: screenHeight * 0.04,
  },
});
