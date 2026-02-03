import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useCallback } from 'react';
import { StackNavigationProp } from '@react-navigation/stack';
import { SvgProps } from 'react-native-svg';

import { screenHeight, screenWidth, typography } from '@assets/utils';
import { MainStackParamList } from '../../pages/main/Main';

export interface Transaction {
  id: string;
  type: number;
  status: string;
  proofs: { [s: string]: string }[];
  timestamp: number;
  fee: number;
}

export interface TransferTransaction extends Transaction {
  recipient: string;
  amount: number;
  tokenId?: string;
  unity?: number;
  ticker?: string;
  nft?: { collection: string; index: number };
  leaseStatus?: string;
}

export interface ContractTransaction extends Transaction {
  contractId: string;
  functionData?: string;
}

const TransactionBase = (props: {
  Icon: React.FC<SvgProps>;
  text: string;
  textSecondary: string;
  navigation: StackNavigationProp<MainStackParamList>;
  txInfo: ContractTransaction | TransferTransaction;
}) => {
  const displayTime = (timestamp: number) => {
    const difference = new Date().getTime() / 1e3 - timestamp / 1e9;
    if (difference > 60 * 60 * 24)
      return `${Math.floor(difference / (60 * 60 * 24))}d`;
    else if (difference > 60 * 60)
      return `${Math.floor(difference / (60 * 60))}h`;
    else if (difference > 60) return `${Math.floor(difference / 60)}m`;
    else return `${Math.floor(difference)}s`;
  };

  const navigateToTransactionInfo = useCallback(() => {
    props.navigation.navigate('Transaction', props.txInfo);
  }, [props.txInfo]);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={navigateToTransactionInfo}>
      <View style={{ flexDirection: 'row' }}>
        <props.Icon width={screenHeight * 0.05} height={screenHeight * 0.05} />
        <View style={styles.textContainer}>
          <Text style={typography.title2}>{props.text}</Text>
          <Text style={typography.title3}>{props.textSecondary}</Text>
        </View>
      </View>
      <Text style={{ color: '#FFFFFF' }}>
        {displayTime(props.txInfo.timestamp)}
      </Text>
    </TouchableOpacity>
  );
};

export default TransactionBase;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2A2A2A',
    marginBottom: screenHeight * 0.02,
    height: screenHeight * 0.08,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    borderRadius: 8,
    paddingHorizontal: (screenWidth * 16) / 375,
  },
  textContainer: {
    marginLeft: screenWidth * 0.02,
    justifyContent: 'center',
  },
});
