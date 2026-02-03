import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TokenID, VSYS } from '../../js-vsys/src/model';

import { fontScale, screenHeight, typography } from '@assets/utils';
import InfoBox from '@components/InfoBox';
import BackButtonLabel from '@components/BackButtonLabel';
import {
  ContractTransaction,
  TransferTransaction,
} from '@components/transactions/TransactionBase';
import { MainStackParamList } from '../main/Main';
import store from '../../redux/store';
import { getAccount } from '../../utils/getters';

const TransactionScreen = (
  props: StackScreenProps<MainStackParamList, 'Transaction'>
) => {
  const txInfo = props.route.params;
  const isTransferTransaction = (
    transaction: ContractTransaction | TransferTransaction
  ): transaction is TransferTransaction => {
    return 'recipient' in transaction;
  };

  const isContractTransaction = (
    transaction: ContractTransaction | TransferTransaction
  ): transaction is ContractTransaction => {
    return 'contractId' in transaction;
  };

  if (isTransferTransaction(txInfo))
    return (
      <SafeAreaView style={styles.containerMain}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <BackButtonLabel
            navigation={props.navigation}
            label={'Transaction Details'}
          />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            From
          </Text>
          <InfoBox text={txInfo.proofs[0].address} />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            To
          </Text>
          <InfoBox text={txInfo.recipient} />
          {txInfo.nft && (
            <>
              <Text
                style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
                NFT Details
              </Text>
              <InfoBox
                text={'Collection Name'}
                ElemRight={() => (
                  <Text style={styles.amount}>{txInfo.nft!.collection}</Text>
                )}
              />
              <InfoBox
                text={'Token Index'}
                ElemRight={() => (
                  <Text style={styles.amount}>{txInfo.nft!.index}</Text>
                )}
              />
            </>
          )}
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            Transferred Amount
          </Text>
          <InfoBox
            text={'Transfer Amount'}
            ElemRight={() => (
              <Text style={styles.amount}>
                {txInfo.amount / txInfo.unity!} {txInfo.ticker}
              </Text>
            )}
          />
          <InfoBox
            text={'Gas Fees'}
            ElemRight={() => (
              <Text style={styles.amount}>{txInfo.fee / VSYS.UNIT} VSYS</Text>
            )}
          />
          <InfoBox
            text={'Total Amount'}
            ElemRight={() => {
              let amount: string;
              if (
                txInfo.tokenId ===
                (store.getState().chain.type === 'M'
                  ? TokenID.MAINNET_VSYS_TOK_ID
                  : TokenID.TESTNET_VSYS_TOK_ID)
              )
                amount = `${
                  txInfo.amount / txInfo.unity! + txInfo.fee / VSYS.UNIT
                } VSYS`;
              else {
                amount = `${txInfo.amount / txInfo.unity!} ${txInfo.ticker} + ${
                  txInfo.fee / VSYS.UNIT
                } VSYS`;
              }
              return <Text style={styles.amount}>{amount}</Text>;
            }}
          />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            TXID
          </Text>
          <InfoBox
            copyMessage="Transaction ID has been copied!"
            text={txInfo.id.slice(0, 30) + '...'}
            copy={txInfo.id}
          />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            Status
          </Text>
          <InfoBox text={txInfo.status} ElemRight={null} />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            Time
          </Text>
          <InfoBox
            ElemRight={() => (
              <Text style={styles.amount}>
                {new Date(txInfo.timestamp / 1e6).toLocaleTimeString()}
              </Text>
            )}
            text={new Date(txInfo.timestamp / 1e6).toLocaleDateString()}
          />
          {txInfo.leaseStatus === 'active' && (
            <TouchableOpacity
              style={styles.cancelLease}
              onPress={() => {
                const account = getAccount(store.getState());
                account?.leaseCancel(txInfo.id);
                props.navigation.goBack();
              }}>
              <Text style={styles.cancelLeaseText}>Cancel Lease</Text>
            </TouchableOpacity>
          )}
          {txInfo.leaseStatus === 'canceled' && (
            <View style={styles.cancelLease}>
              <Text style={styles.cancelLeaseText}>Lease Cancelled</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  else if (isContractTransaction(txInfo)) {
    return (
      <SafeAreaView style={styles.containerMain}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <BackButtonLabel
            navigation={props.navigation}
            label={'Transaction Details'}
          />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            Transaction Fee
          </Text>

          <InfoBox
            text={'Gas Fees'}
            ElemRight={() => (
              <Text style={styles.amount}>{txInfo.fee / VSYS.UNIT} VSYS</Text>
            )}
          />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            TXID
          </Text>
          <InfoBox
            copyMessage="Transaction ID has been copied!"
            text={txInfo.id.slice(0, 30) + '...'}
            copy={txInfo.id}
          />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            Status
          </Text>
          <InfoBox text={txInfo.status} ElemRight={null} />
          <Text style={[typography.title2, { marginTop: screenHeight * 0.02 }]}>
            Time
          </Text>
          <InfoBox
            ElemRight={() => (
              <Text style={styles.amount}>
                {new Date(txInfo.timestamp / 1e6).toLocaleTimeString()}
              </Text>
            )}
            text={new Date(txInfo.timestamp / 1e6).toLocaleDateString()}
          />
        </ScrollView>
      </SafeAreaView>
    );
  } else return <View></View>;
};

export default TransactionScreen;

const styles = StyleSheet.create({
  containerMain: {
    paddingTop: screenHeight / 40,
    paddingHorizontal: 16,
    backgroundColor: '#1C1C1C',
    flex: 1,
  },
  amount: {
    fontSize: 14 * fontScale,
    color: '#ffffff',
    fontFamily: 'Aeonik-Bold',
  },
  scroll: { paddingBottom: screenHeight / 20 },
  cancelLease: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: screenHeight * 0.03,
    alignSelf: 'center',
  },
  cancelLeaseText: {
    color: '#ff6969',
    fontFamily: 'Aeonik-Regular',
  },
});
