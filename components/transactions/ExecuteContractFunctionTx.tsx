import React from 'react';
import { StackNavigationProp } from '@react-navigation/stack';

import TransactionBase, { ContractTransaction } from './TransactionBase';
import TxSuccessSVG from '@assets/transactions/txSuccess.svg';
import TxFailSVG from '@assets/transactions/txFail.svg';
import { MainStackParamList } from '../../pages/main/Main';

const ExecuteContractFunctionTx = (props: {
  navigation: StackNavigationProp<MainStackParamList>;
  txInfo: ContractTransaction;
}) => {
  const { navigation, txInfo } = props;
  if (txInfo.status === 'Success') {
    return (
      <TransactionBase
        Icon={TxSuccessSVG}
        text="Contract Function Executed"
        textSecondary={`Contract ID: ${txInfo.contractId.slice(0, 15) + '...'}`}
        navigation={navigation}
        txInfo={txInfo}
      />
    );
  } else
    return (
      <TransactionBase
        Icon={TxFailSVG}
        text="Contract Function Failed"
        textSecondary={`Contract ID: ${
          'contractId' in txInfo && txInfo.contractId.slice(0, 15) + '...'
        }`}
        navigation={navigation}
        txInfo={txInfo}
      />
    );
};

export default ExecuteContractFunctionTx;
