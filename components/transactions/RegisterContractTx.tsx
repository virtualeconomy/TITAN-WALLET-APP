import React from 'react';
import { StackNavigationProp } from '@react-navigation/stack';

import TransactionBase, { ContractTransaction } from './TransactionBase';
import TxSuccessSVG from '@assets/transactions/txSuccess.svg';
import TxFailSVG from '@assets/transactions/txFail.svg';
import { MainStackParamList } from '../../pages/main/Main';

const RegisterContractTx = (props: {
  navigation: StackNavigationProp<MainStackParamList>;
  txInfo: ContractTransaction;
}) => {
  const { navigation, txInfo } = props;
  if (txInfo.status === 'Success')
    return (
      <TransactionBase
        text="Contract Registered"
        textSecondary={`Contract ID: ${txInfo.contractId.slice(0, 15) + '...'}`}
        Icon={TxSuccessSVG}
        navigation={navigation!}
        txInfo={txInfo}
      />
    );
  else
    return (
      <TransactionBase
        text="Contract Registration Failed"
        textSecondary={`Contract ID: ${txInfo.contractId.slice(0, 15) + '...'}`}
        Icon={TxFailSVG}
        navigation={navigation!}
        txInfo={txInfo}
      />
    );
};

export default RegisterContractTx;
