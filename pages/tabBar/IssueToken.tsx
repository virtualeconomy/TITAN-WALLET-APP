import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import DismissKeyboardView from '@components/DismissKeyboardView';
import { screenHeight, typography } from '@assets/utils';
import { StackScreenProps } from '@react-navigation/stack';
import { HomeStackParamList } from './HomeStack';
import BackButtonLabel from '@components/BackButtonLabel';
import Button from '@components/Button';
import InputBox, { useInputReducer } from '@components/InputBox';
import { TokCtrtWithoutSplit } from 'js-vsys/src/contract/tok_ctrt_no_split';
import { getAccount, shouldKeepPreviousValue } from 'utils/getters';
import { useDispatch, useSelector } from 'react-redux';
import store from 'redux/store';
import { addMainToken, addTestToken } from 'redux/slices/tokenSlice';

const IssueToken = (
  props: StackScreenProps<HomeStackParamList, 'IssueToken'>
) => {
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const [tokenName, tokenNameDispatch] = useInputReducer();
  const [max, maxDispatch] = useInputReducer();
  const [unit, unitDispatch] = useInputReducer();
  const [contractDescription, contractDescriptionDispatch] = useInputReducer();
  const [tokenDescription, tokenDescriptionDispatch] = useInputReducer();
  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <BackButtonLabel label="Issue Token" navigation={props.navigation} />
        <View style={styles.box}>
          <Text style={typography.title2}>Token Name</Text>
          <InputBox
            state={tokenName}
            dispatch={tokenNameDispatch}
            placeholder={'Insert Token Name Here'}
          />
        </View>
        <View style={styles.box}>
          <Text style={typography.title2}>Contract Description</Text>
          <InputBox
            state={contractDescription}
            dispatch={contractDescriptionDispatch}
            placeholder={'Insert Contract Description Here'}
          />
        </View>
        <View style={styles.box}>
          <Text style={typography.title2}>Token Description</Text>
          <InputBox
            state={tokenDescription}
            dispatch={tokenDescriptionDispatch}
            placeholder={'Insert Token Description Here'}
          />
        </View>
        <View style={styles.box}>
          <Text style={typography.title2}>Max Supply</Text>
          <InputBox state={max} dispatch={maxDispatch} placeholder={'0.00'} />
        </View>
        <View style={styles.box}>
          <Text style={typography.title2}>Unity</Text>
          <InputBox
            state={unit}
            dispatch={unitDispatch}
            placeholder={'Insert Token Unity Here'}
          />
        </View>
        <Button
          disabled={
            [tokenName, max, unit].filter(({ value }) => !value).length !== 0
          }
          style={styles.button}
          onPress={async () => {
            const contract = await TokCtrtWithoutSplit.register(
              account,
              +max.value,
              +unit.value,
              tokenDescription.value,
              contractDescription.value
            );
            const tokenInfo = {
              name: tokenName.value,
              token_id: contract.getTokId(0).data,
              ticker: tokenName.value,
              contract_id: contract.ctrtId.data,
              logo: '',
              max_supply: max.value,
              unity: unit.value,
              description: tokenDescription.value,
            };
            if (store.getState().chain.type === 'M')
              store.dispatch(addMainToken(tokenInfo));
            else store.dispatch(addTestToken(tokenInfo));
            props.navigation.goBack();
          }}>
          Issue
        </Button>
      </View>
    </DismissKeyboardView>
  );
};

export default IssueToken;

const styles = StyleSheet.create({
  containerMain: {
    paddingTop: screenHeight / 40,
    paddingHorizontal: 16,
    backgroundColor: '#1c1c1c',
    flex: 1,
  },
  box: { marginTop: screenHeight * 0.03 },
  button: { position: 'absolute', bottom: '2%', alignSelf: 'center' },
});
