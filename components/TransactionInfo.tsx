import React from 'react';
import { View } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';

import { MainStackParamList } from '../pages/main/Main';
import LeaseTx from './transactions/LeaseTx';
import RegisterContractTx from './transactions/RegisterContractTx';
import ExecuteContractFunctionTx from './transactions/ExecuteContractFunctionTx';
import TransferTx from './transactions/TransferTx';
import {
  ContractTransaction,
  TransferTransaction,
} from './transactions/TransactionBase';

const TransactionInfo = (props: {
  txInfo: TransferTransaction | ContractTransaction;
  navigation: StackNavigationProp<MainStackParamList, 'Transaction'>;
}) => {
  const transactionComponents = [
    undefined,
    TransferTx,
    LeaseTx,
    undefined,
    undefined,
    undefined,
    undefined,
    RegisterContractTx,
    ExecuteContractFunctionTx,
  ];

  const TransactionComponent = transactionComponents[props.txInfo.type - 1];
  return TransactionComponent ? (
    <TransactionComponent
      navigation={props.navigation}
      txInfo={props.txInfo as TransferTransaction & ContractTransaction}
    />
  ) : (
    <View></View>
  );
};

export default React.memo(TransactionInfo);
