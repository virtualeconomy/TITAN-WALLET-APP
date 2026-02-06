import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { ExecCtrtFee, PaymentFee, TokenID } from '../../js-vsys/src/model';
import { useDispatch } from 'react-redux';
import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import VSYSToken from '@assets/tokens/VSYS.svg';
import OtherToken from '@assets/tokens/other.svg';
import QRCode from '@assets/pics/qrCode.svg';
import Button from '@components/Button';
import BackButtonLabel from '@components/BackButtonLabel';
import { HomeStackParamList } from './HomeStack';
import store from '../../redux/store';
import SendKeyboardInterface from '@components/SendKeyboardInterface';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';
import InfoSVG from '@assets/pics/info.svg';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import {
  addTimeout,
  countDown,
  showPopup,
} from '../../redux/slices/popupSlice';
import BigNumber from 'bignumber.js';
import FallbackImage from '@components/FallbackImage';

const Send = (props: StackScreenProps<HomeStackParamList, 'Send'>) => {
  const { tokenData, balance, VSYSBalance, VSYSRate } = props.route.params;
  const [amount, amountDispatch] = useInputReducer();
  const [description, descriptionDispatch] = useInputReducer();
  const [openKeyBoard, setOpenKeyBoard] = useState(false);
  const [address, addressDispatch] = useInputReducer(
    props.route.params.address
  );
  const dispatch = useDispatch();
  //Temporary check for XGZ. Need to add type field in the github verified token
  const isWhitelistToken = tokenData.type?.includes('Whitelist')
    ? true
    : tokenData.name.includes('GoldZIP')
      ? true
      : false;

  const isVSYS = [
    TokenID.MAINNET_VSYS_TOK_ID,
    TokenID.TESTNET_VSYS_TOK_ID,
  ].includes(tokenData.token_id);
  const fee = isVSYS
    ? PaymentFee.default().amount
    : ExecCtrtFee.default().amount;
  const maxAmount = isVSYS ? (balance > +fee! ? balance - +fee! : 0) : balance;
  const warningHandler = () => {
    dispatch(
      showPopup({
        message:
          'Because this is a V2 Contract Token, the transaction might fail if the address is not whitelisted. ',
        type: 'warning',
      })
    );
    dispatch(addTimeout(setTimeout(() => dispatch(countDown()), 2000)));
  };
  useEffect(() => {
    if (+amount.value === 0) return;
    if (isNaN(+amount.value))
      amountDispatch({
        type: InputActions.SET_ERROR,
        payload: 'Invalid amount.',
      });
    if (+amount.value + +fee! > balance && isVSYS)
      amountDispatch({
        type: InputActions.SET_ERROR,
        payload: 'Insufficient funds.',
      });
    if (+amount.value > balance && !isVSYS)
      amountDispatch({
        type: InputActions.SET_ERROR,
        payload: 'Insufficient funds.',
      });
  }, [amount.value]);

  useEffect(() => {
    addressDispatch({
      type: InputActions.SET_VALUE,
      payload: props.route.params.address ?? '',
    });
  }, [props.route.params]);
  return (
    <DismissKeyboardView>
      <View style={{ flex: 1 }}>
        <ScrollView
          style={styles.containerMain}
          contentContainerStyle={{ paddingBottom: '10%' }}>
          <BackButtonLabel navigation={props.navigation} label="" />
          <View style={styles.header}>
            {tokenData.ticker === 'VSYS' ? (
              <VSYSToken
                style={styles.tokenLogoBig}
                width={screenHeight * 0.05}
                height={screenHeight * 0.05}
              />
            ) : tokenData.logo === '' ? (
              <OtherToken
                style={styles.tokenLogoBig}
                width={screenHeight * 0.05}
                height={screenHeight * 0.05}
              />
            ) : (
              <FallbackImage
                source={{ uri: tokenData.logo }}
                style={styles.tokenLogoDef}
              />
            )}
            <Text style={styles.headText}>Send {tokenData.ticker}</Text>
          </View>

          <View style={styles.assets}>
            <Text style={typography.title2}>Assets</Text>
            <View style={styles.tokenBox}>
              {tokenData.ticker === 'VSYS' ? (
                <VSYSToken
                  style={styles.tokenLogo}
                  width={screenHeight * 0.04}
                  height={screenHeight * 0.04}
                />
              ) : tokenData.logo === '' ? (
                <OtherToken
                  style={styles.tokenLogo}
                  width={screenHeight * 0.04}
                  height={screenHeight * 0.04}
                />
              ) : (
                <FallbackImage
                  source={{ uri: tokenData.logo }}
                  style={styles.tokenLogo}
                />
              )}
              <View style={styles.tokenInfo}>
                <Text style={typography.title2}>
                  {tokenData.name !== '' ? tokenData.name : tokenData.ticker}
                </Text>
                <Text style={typography.title3}>
                  {(balance ?? '') + ' ' + tokenData.ticker}
                </Text>
              </View>
              {isVSYS && (
                <Text style={styles.rate}>
                  {isNaN(VSYSRate * balance)
                    ? '0.00'
                    : (VSYSRate * balance).toFixed(2)}{' '}
                  USD
                </Text>
              )}
            </View>
            {isWhitelistToken && (
              <View style={styles.warningBox}>
                <TouchableWithoutFeedback onPress={warningHandler}>
                  <Text style={styles.warningText}>
                    Warning! This is a V2 Contract Token.{' '}
                  </Text>
                </TouchableWithoutFeedback>
                <TouchableWithoutFeedback onPress={warningHandler}>
                  <InfoSVG />
                </TouchableWithoutFeedback>
              </View>
            )}
          </View>

          <View style={{ marginBottom: '5%' }}>
            <Text style={typography.title2}>Recipient Address</Text>
            <InputBox
              state={address}
              dispatch={addressDispatch}
              placeholder={'Recipient Address'}>
              <TouchableOpacity
                onPress={async () => {
                  const permission =
                    Platform.OS === 'ios'
                      ? PERMISSIONS.IOS.CAMERA
                      : PERMISSIONS.ANDROID.CAMERA;
                  const result = await request(permission);
                  if (result === RESULTS.GRANTED)
                    props.navigation.navigate('QRScanner', {
                      ...props.route.params,
                      source: 'SEND',
                    });
                }}>
                <QRCode
                  height={screenWidth * 0.07}
                  width={screenWidth * 0.07}
                />
              </TouchableOpacity>
            </InputBox>
          </View>

          <View style={{ marginBottom: '5%' }}>
            <Text style={typography.title2}>Amount</Text>

            <InputBox
              placeholder={'0.00'}
              keyboardType="decimal-pad"
              state={amount}
              editable={Platform.OS === 'ios' ? false : true}
              onPressIn={() => {
                setOpenKeyBoard(true);
              }}
              caretHidden={true}
              showSoftInputOnFocus={Platform.OS === 'android' ? false : true}
              dispatch={amountDispatch}>
              <TouchableOpacity
                onPress={() => {
                  if (isVSYS) {
                    amountDispatch({
                      type: InputActions.SET_VALUE,
                      payload: (balance > +fee!
                        ? BigNumber(balance).minus(+fee!)
                        : '0'
                      ).toString(),
                    });
                  }
                  else
                    amountDispatch({
                      type: InputActions.SET_VALUE,
                      payload: balance.toString(),
                    });
                }}>
                <Text style={styles.maxButton}>MAX</Text>
              </TouchableOpacity>
            </InputBox>
          </View>

          <View style={{ marginBottom: '15%' }}>
            <Text style={typography.title2}>Description (Optional)</Text>
            <InputBox
              state={description}
              dispatch={descriptionDispatch}
              placeholder={'Enter Description'}
            />
          </View>
          <Button
            style={styles.button}
            disabled={VSYSBalance < +fee!}
            onPress={async () => {
              if (+amount.value === 0 || address.value.trim() === '') {
                if (+amount.value === 0)
                  amountDispatch({
                    type: InputActions.SET_ERROR,
                    payload: 'Please, enter the amount.',
                  });
                if (address.value.trim() === '')
                  addressDispatch({
                    type: InputActions.SET_ERROR,
                    payload: 'Please, enter the address.',
                  });
              } else {
                const endpoint =
                  (store.getState().chain.type === 'M'
                    ? store.getState().chain.urlMainnet
                    : store.getState().chain.urlTestnet) +
                  '/addresses/validate/' +
                  address.value.trim();
                const response = await (await fetch(endpoint)).json();
                if (response.valid) {
                  props.navigation.navigate('SendConfirm', {
                    tokenData,
                    amount: amount.value,
                    fee: +fee!,
                    description: description.value,
                    address: address.value.trim(),
                  });
                } else
                  addressDispatch({
                    type: InputActions.SET_ERROR,
                    payload: 'Address invalid. Please, try again.',
                  });
              }
            }}>
            {VSYSBalance >= +fee! ? 'Send' : 'Not enough VSYS'}
          </Button>
        </ScrollView>
        <SendKeyboardInterface
          baseAmount={amount.value}
          tokenName={tokenData.ticker}
          openKeyBoard={openKeyBoard}
          setOpenKeyBoard={setOpenKeyBoard}
          amountDispatch={amountDispatch}
          maxAmount={maxAmount}
        />
      </View>
    </DismissKeyboardView>
  );
};

export default Send;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1c1c1c',
    paddingHorizontal: '5%',
    paddingVertical: '10%',
    // color: 'red',

    // marginBottom: '10%',
  },
  tokenLogoBig: {
    width: screenHeight * 0.08,
    height: screenHeight * 0.08,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: '3%',
  },
  tokenLogoDef: {
    width: screenHeight * 0.07,
    height: screenHeight * 0.09,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: '3%',
  },
  header: {
    alignSelf: 'center',
    alignItems: 'center',
    bottom: screenHeight * 0.03,
  },
  headText: {
    fontSize: fontScale * 22,
    color: '#ffffff',
    fontFamily: 'Aeonik-Bold',
  },
  tokenInfo: {
    marginLeft: '4%',
  },

  tokenBox: {
    width: '100%',
    height: screenHeight * 0.08,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    padding: '4%',
    marginTop: screenHeight * 0.01,
    backgroundColor: '#2a2a2a',
  },
  tokenLogo: {
    width: screenHeight * 0.04,
    height: screenHeight * 0.04,
    resizeMode: 'contain',
    borderRadius: 8,
  },
  warningBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
  warningText: {
    color: '#01A0C7',
    fontSize: 12,
    fontWeight: '500',
  },

  rate: {
    position: 'absolute',
    right: '5%',
    fontSize: fontScale * 16,
    color: '#ffffff',
    fontFamily: 'Aeonik-Regular',
  },
  maxButton: {
    color: '#00A0C8',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  assets: { marginBottom: '7%' },
  button: {
    alignSelf: 'center',
    // position: 'absolute',
    bottom: '5%',
  },
});
