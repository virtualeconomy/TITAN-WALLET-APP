import React from 'react';
import { StackNavigationProp } from '@react-navigation/stack';

import { TransferTransaction } from './TransactionBase';
import { MainStackParamList } from '../../pages/main/Main';
import { getAccount } from '../../utils/getters';
import store from '../../redux/store';
import SendTx from './SendTx';
import ReceiveTx from './ReceiveTx';

const TransferTx = (props: {
  navigation: StackNavigationProp<MainStackParamList>;
  txInfo: TransferTransaction;
}) => {
  const { navigation, txInfo } = props;
  const account = getAccount(store.getState())!;
  return txInfo.proofs[0].address === account.addr.data ? (
    <SendTx navigation={navigation} txInfo={txInfo} />
  ) : (
    <ReceiveTx navigation={navigation} txInfo={txInfo} />
  );
};

export default TransferTx;
