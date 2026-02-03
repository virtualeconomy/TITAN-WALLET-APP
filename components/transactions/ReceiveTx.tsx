import React from 'react';
import { StackNavigationProp } from '@react-navigation/stack';

import TransactionBase, { TransferTransaction } from './TransactionBase';
import TxFailSVG from '@assets/transactions/txFail.svg';
import ReceivedSVG from '@assets/transactions/received.svg';

import { MainStackParamList } from '../../pages/main/Main';
import store from '../../redux/store';

const ReceiveTx = (props: {
  navigation: StackNavigationProp<MainStackParamList>;
  txInfo: TransferTransaction;
}) => {
  const { navigation, txInfo } = props;
  if (txInfo.tokenId) {
    const {
      tokenListMain,
      tokenListVerifiedMain,
      tokenListTest,
      tokenListVerifiedTest,
    } = store.getState().tokens;
    const tokenList =
      store.getState().chain.type === 'M'
        ? [...tokenListMain, ...tokenListVerifiedMain]
        : [...tokenListTest, ...tokenListVerifiedTest];
    const tokenIds = tokenList.map((token) => token.token_id);
    const token = tokenList[tokenIds.indexOf(txInfo.tokenId)];
    txInfo.unity = token?.unity;
    txInfo.ticker = token?.ticker;
  } else if (txInfo.nft) {
    txInfo.unity = 1;
    txInfo.ticker = 'NFT';
  }

  if (props.txInfo.status === 'Success')
    return (
      <TransactionBase
        text={`Received ${txInfo.amount / txInfo.unity!} ${txInfo.ticker}`}
        textSecondary={`To: ${txInfo.recipient!.slice(0, 15)}...`}
        Icon={ReceivedSVG}
        navigation={navigation}
        txInfo={txInfo}
      />
    );
  else
    return (
      <TransactionBase
        text={`Transfer Failed: ${txInfo.amount / txInfo.unity!} ${
          txInfo.ticker
        }`}
        textSecondary={`From: ${txInfo.recipient!.slice(0, 15)}...`}
        Icon={TxFailSVG}
        navigation={navigation}
        txInfo={txInfo}
      />
    );
};

export default ReceiveTx;
