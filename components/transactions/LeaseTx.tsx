import React from 'react';
import { StackNavigationProp } from '@react-navigation/stack';

import { VSYS } from '../../js-vsys/src/model';

import TransactionBase, { TransferTransaction } from './TransactionBase';
import TxSuccessSVG from '@assets/transactions/txSuccess.svg';
import TxFailSVG from '@assets/transactions/txFail.svg';
import { MainStackParamList } from '../../pages/main/Main';

const LeaseTx = (props: {
  navigation: StackNavigationProp<MainStackParamList>;
  txInfo: TransferTransaction;
}) => {
  const { navigation, txInfo } = props;
  txInfo.unity = VSYS.UNIT;
  txInfo.ticker = 'VSYS';
  if (txInfo.status === 'Success')
    return (
      <TransactionBase
        text={`Leased ${txInfo.amount / txInfo.unity} VSYS ${
          txInfo.leaseStatus === 'canceled' ? '(Cancelled)' : ''
        }`}
        textSecondary={`To: ${txInfo.recipient!.slice(0, 15)}...`}
        Icon={TxSuccessSVG}
        navigation={navigation}
        txInfo={txInfo}
      />
    );
  else
    return (
      <TransactionBase
        text={`Lease Failed: ${txInfo.amount / txInfo.unity} VSYS`}
        textSecondary={`To: ${txInfo.recipient!.slice(0, 15)}...`}
        Icon={TxFailSVG}
        navigation={navigation}
        txInfo={txInfo}
      />
    );
};

export default LeaseTx;
