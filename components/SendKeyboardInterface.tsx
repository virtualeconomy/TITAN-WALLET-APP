import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React, { useEffect, useState } from 'react';
import Button from '@components/Button';
import UndoSVG from '@assets/pics/Undo.svg';
import KeyboardButton from './KeyboardButton';
import { BackButtonState } from '@components/BackButtonLabel';
import { InputActions, PasswordActions } from './InputBox';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

interface IProps {
  tokenName: String;
  openKeyBoard: boolean;
  baseAmount: string;
  maxAmount: number;
  setOpenKeyBoard: (val: boolean) => void;
  amountDispatch: React.Dispatch<{
    type: InputActions | PasswordActions;
    payload?: string | undefined;
  }>;
}

const SendKeyboardInterface = ({
  tokenName,
  openKeyBoard,
  setOpenKeyBoard,
  amountDispatch,
  baseAmount,
  maxAmount,
}: IProps) => {
  const [amount, setAmount] = useState('0.00');
  const [dotUsed, setDotUsed] = useState(false);
  const [insufficientBalance, setInsufficientBalace] = useState(false);
  const shared = useSharedValue('-100%');
  const ANIMATION_DURATION = 350;
  const animatedStyle = useAnimatedStyle(() => ({
    bottom: withTiming(shared.value, {
      easing: Easing.inOut(Easing.circle),
      duration: ANIMATION_DURATION,
    }),
  }));

  useEffect(() => {
    if (+amount > maxAmount) {
      setInsufficientBalace(true);
    } else {
      setInsufficientBalace(false);
    }
  }, [amount]);

  const amountHandler = (value: string) => {
    const indexOfDot = amount.indexOf('.');
    const decimalPart =
      indexOfDot === -1 ? amount : amount.slice(0, indexOfDot);
    const fractionalPart =
      indexOfDot === -1 ? '' : amount.slice(indexOfDot + 1);
    if (value === '.' && !dotUsed) {
      setDotUsed(true);
    } else if (value === '.') return;

    let newAmount;
    if (value === 'del') {
      if (amount === '0.00' && dotUsed) {
        setAmount((prev) => prev.slice(0, -1));
        return;
      }
      if (amount === '0.00') return;

      if (amount.length === 1) {
        setAmount('0.00');
        setDotUsed(false);
        return;
      }
      if (amount[amount.length - 1] === '.') {
        if (amount[amount.length - 2] === '0') {
          setAmount('0.00');
          setDotUsed(false);
          return;
        }
        setAmount((prev) => prev.slice(0, -1));
        setDotUsed(false);
      } else {
        setAmount((prev) => prev.slice(0, -1));
      }

      return;
    }
    if (amount === '0.00' && !dotUsed) {
      if (value === '0') return;
      newAmount = value === '.' ? '0.' : value;
    } else {
      newAmount = !dotUsed
        ? decimalPart + value
        : decimalPart + '.' + fractionalPart + value;
    }
    setAmount(newAmount);
  };
  useEffect(() => {
    shared.value = openKeyBoard ? '0%' : '-100%';
  }, [openKeyBoard]);
  useEffect(() => {
    if (baseAmount !== '') setAmount(baseAmount);
    else setAmount('0.00');
  }, [baseAmount, openKeyBoard]);
  return (
    <Animated.View style={[styles.keyboardContainer, animatedStyle]}>
      <View style={styles.keyboardHeader}>
        <View style={styles.backButton}>
          <BackButtonState onPress={() => setOpenKeyBoard(false)} label="" />
        </View>
        <Text style={styles.titleText}>Enter Amount</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={insufficientBalance ? styles.errorAmount : styles.amountText}>
          {amount}
        </Text>
        <Text style={styles.tokenText}>{tokenName}</Text>
        {insufficientBalance && (
          <Text style={styles.errorMessage}>
            Insufficient balance. Your max is {maxAmount} {tokenName}
          </Text>
        )}
      </View>
      <View>
        <View style={styles.numberBox}>
          <KeyboardButton onPress={amountHandler} text={'1'} type="primary" />
          <KeyboardButton onPress={amountHandler} text={'2'} type="primary" />
          <KeyboardButton onPress={amountHandler} text={'3'} type="primary" />
        </View>
        <View style={styles.numberBox}>
          <KeyboardButton onPress={amountHandler} text={'4'} type="primary" />
          <KeyboardButton onPress={amountHandler} text={'5'} type="primary" />
          <KeyboardButton onPress={amountHandler} text={'6'} type="primary" />
        </View>
        <View style={styles.numberBox}>
          <KeyboardButton onPress={amountHandler} text={'7'} type="primary" />
          <KeyboardButton onPress={amountHandler} text={'8'} type="primary" />
          <KeyboardButton onPress={amountHandler} text={'9'} type="primary" />
        </View>
        <View style={styles.numberBox}>
          <KeyboardButton onPress={amountHandler} text={'.'} type="secondary" />
          <KeyboardButton onPress={amountHandler} text={'0'} type="primary" />
          <KeyboardButton
            onPress={amountHandler}
            text={''}
            type="secondary"
            del
          />
        </View>
      </View>
      <View style={{ padding: 35 }}>
        <Button
          onPress={() => {
            amountDispatch({ type: InputActions.SET_VALUE, payload: amount });
            setOpenKeyBoard(false);
          }}>
          Next
        </Button>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: {
    position: 'absolute',
    height: '100%',
    width: '100%',
    backgroundColor: '#0C0C0C',
    zIndex: 5,
    bottom: '-100%',
  },
  keyboardHeader: {
    marginHorizontal: 19,
    marginTop: 24,
    flexDirection: 'row',
    marginBottom: 42,
  },
  backButton: {
    position: 'absolute',
    zIndex: 10,
  },
  titleText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
    flex: 1,
    textAlign: 'center',
  },
  amountText: {
    color: '#B0B0B0',
    fontSize: 36,
    width: '100%',
    textAlign: 'center',
  },
  errorMessage: {
    color: '#FF6969',
    textAlign: 'center',
    alignSelf: 'center',
    paddingTop: 8,
    width: '80%',
  },
  errorAmount: {
    color: '#FF6969',
    fontSize: 36,
    width: '100%',
    textAlign: 'center',
  },
  tokenText: {
    marginTop: 8,
    color: 'white',
    fontSize: 36,
    width: '100%',
    textAlign: 'center',
  },
  textNumber: {
    color: 'white',
    paddingVertical: 8,
    fontWeight: '700',
    fontSize: 24,
    textAlign: 'center',
  },
  buttonText: {
    width: 114,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberBox: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

export default SendKeyboardInterface;
