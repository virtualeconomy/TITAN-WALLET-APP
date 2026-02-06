import {
  StyleSheet,
  Text,
  View,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNetInfo } from '@react-native-community/netinfo';

import { NodeAPI } from '../../js-vsys/src/api';
import { Chain, ChainID } from '../../js-vsys/src/chain';
import { Amount, DataStack } from '../../js-vsys/src/data_entry';
import { Addr, B58Str, Long, TokenID } from '../../js-vsys/src/model';
import { BaseTokCtrt } from '../../js-vsys/src/contract/ctrt';

import store, { RootState } from '../../redux/store';
import TransactionInfo from '@components/TransactionInfo';
import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import FilterSVG from '@assets/pics/filter.svg';
import { TabBarParamList } from './TabBar';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import {
  ContractTransaction,
  Transaction,
  TransferTransaction,
} from '@components/transactions/TransactionBase';
import NoConnection from './NoConnection';
import { felix, octopusMainnet, octopusTestnet } from './NFT';
import { filterOptions } from './FilterTransactions';

const HistoryScreen = (
  props: BottomTabScreenProps<TabBarParamList, 'History'>
) => {
  const chainType = useSelector((state: RootState) => state.chain.type);
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const address = account.addr.data;

  const getTransactions = async (amount: number) => {
    const api = NodeAPI.new(
      chainType === 'M'
        ? store.getState().chain.urlMainnet
        : store.getState().chain.urlTestnet
    );
    const chain = new Chain(
      api,
      chainType === 'M'
        ? new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
        : new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
    );

    const endpoint = '/address/' + address + '/limit/' + amount;
    const response = (await api.tx.get(endpoint)) as (
      | TransferTransaction
      | ContractTransaction
    )[][];
    const txs = response[0].map(
      (tx: TransferTransaction | ContractTransaction, idx) => {
        let txBase: Transaction = {
          id: tx.id,
          status: tx.status,
          proofs: tx.proofs,
          timestamp: tx.timestamp,
          fee: tx.fee,
          type: tx.type,
        };

        if ('recipient' in tx) {
          return {
            ...txBase,
            leaseStatus: tx.leaseStatus,
            recipient: tx.recipient,
            amount: +tx.amount,
            tokenId:
              chainType === 'M'
                ? TokenID.MAINNET_VSYS_TOK_ID
                : TokenID.TESTNET_VSYS_TOK_ID,
          };
        }
        try {
          if ('contractId' in tx && 'functionData' in tx) {
            const dataStack = DataStack.deserialize(
              new B58Str(tx.functionData).bytes
            );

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
            const tokenIds = tokenList.map((data) => data.token_id);
            const tokenId = new BaseTokCtrt(tx.contractId, chain).getTokId(0);
            const recipient = dataStack.entries[0].data.data;
            const octopusContractId =
              chainType === 'M'
                ? octopusMainnet.contractId
                : octopusTestnet.contractId;
            if ([felix.contractId, octopusContractId].includes(tx.contractId)) {
              return {
                ...txBase,
                type: 2,
                amount: 1,
                recipient: dataStack.entries[0].data.data,
                contractId: tx.contractId,
                functionData: tx.functionData,
                nft: {
                  collection:
                    tx.contractId === felix.contractId
                      ? 'Felix Dictionary'
                      : 'NFT Octopus',
                  index: dataStack.entries[1].data.data,
                },
              };
            } else if (tokenIds.includes(tokenId.data)) {
              try {
                new Addr(recipient);
                new Amount(new Long(dataStack.entries[1].data.data));
                if (dataStack.entries.length === 2) {
                  return {
                    ...txBase,
                    type: 2,
                    amount: +dataStack.entries[1].data.data,
                    contractId: tx.contractId,
                    functionData: tx.functionData,
                    recipient: recipient,
                    tokenId: tokenId.data,
                  };
                }
              } catch { }
            }
          }
        } catch (e) { console.log(e); }
        return {
          ...txBase,
          contractId: tx.contractId,
          functionData: tx.functionData,
        };
      }
    );

    return txs;
  };

  const [transactions, setTransactions] = useState<
    (TransferTransaction | ContractTransaction)[]
  >([]);
  const [filteredTransactions, setFilteredTransactions] = useState<
    (TransferTransaction | ContractTransaction)[]
  >([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<typeof filterOptions[number][]>([
    ...filterOptions,
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getTransactions(100)
      .then((txs: (TransferTransaction | ContractTransaction)[]) => {
        setTransactions([...txs]);
        setLoading(false);
      })
      .catch((e) => { console.log(e); setLoading(false); });
  }, [
    address,
    store.getState().chain.urlMainnet,
    store.getState().chain.urlTestnet,
  ]);

  useEffect(() => {
    const filterFunction = (tx: TransferTransaction | ContractTransaction) => {
      if (
        filters.includes('Sent') &&
        tx.type === 2 &&
        'recipient' in tx &&
        tx.recipient !== address
      )
        return true;
      if (
        filters.includes('Received') &&
        tx.type === 2 &&
        'recipient' in tx &&
        tx.recipient === address
      )
        return true;
      if (filters.includes('Lease') && tx.type === 3) return true;
      if (filters.includes('Register Contract') && tx.type === 8) return true;
      if (filters.includes('Execute Contract Function') && tx.type === 9)
        return true;
      return false;
    };
    setFilteredTransactions(transactions.filter(filterFunction));
  }, [filters, transactions]);

  const TransactionItem = ({
    index,
    item,
  }: {
    index: number;
    item: TransferTransaction | ContractTransaction;
  }) => {
    const yesterday = new Date(new Date().setDate(new Date().getDate() - 1));
    const dateThis =
      index !== 0
        ? new Date(filteredTransactions[index - 1]?.timestamp / 1e6)
        : new Date();
    const datePrev = new Date(item.timestamp / 1e6);
    return (
      <View style={{ alignItems: 'center' }}>
        {index !== 0 &&
          dateThis.toLocaleDateString() !== datePrev.toLocaleDateString() && (
            <View style={styles.dateContainer}>
              <Text style={styles.dateText}>
                {yesterday.toLocaleDateString() ===
                  datePrev.toLocaleDateString()
                  ? 'Yesterday'
                  : new Date(
                    filteredTransactions[index]?.timestamp / 1e6
                  ).toLocaleDateString()}
              </Text>
            </View>
          )}

        <TransactionInfo
          txInfo={item}
          navigation={props.navigation.getParent()}
        />
      </View>
    );
  };

  return (
    <View style={styles.containerMain}>
      <View style={styles.titleContainer}>
        <View style={styles.filterButton} />
        <Text style={[typography.title1]}>Recent Activity</Text>
        <TouchableOpacity
          onPress={() =>
            props.navigation.getParent()!.navigate('FilterTransactions', {
              filters: filters,
              setFilters: setFilters,
            })
          }
          style={[styles.filterButton, { backgroundColor: '#2A2A2A' }]}>
          <FilterSVG height={screenHeight * 0.03} width={screenHeight * 0.03} />
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator
            color={'#01A0C7'}
            size={'large'}
            style={styles.loader}
          />
        </View>
      ) : filteredTransactions.length > 0 ? (
        <FlatList
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          style={styles.list}
          data={filteredTransactions}
          refreshControl={
            <RefreshControl
              colors={['#01A0C7', '#0081A1']}
              tintColor={'#01A0C7'}
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                getTransactions(100).then(
                  (txs: (TransferTransaction | ContractTransaction)[]) => {
                    setTransactions(txs);
                    setRefreshing(false);
                  }
                );
              }}
            />
          }
          renderItem={TransactionItem}
        />
      ) : (
        <View style={{ marginTop: '40%' }}>
          <Text style={typography.title2}>
            {transactions.length === 0
              ? 'No recent transactions'
              : 'No transactions match your criteria'}
          </Text>
        </View>
      )}
    </View>
  );
};

const History = (props: BottomTabScreenProps<TabBarParamList, 'History'>) => {
  const netInfo = useNetInfo();

  if (netInfo.isConnected === false) {
    return <NoConnection />;
  }

  return <HistoryScreen {...props} />;
};

export default History;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    paddingHorizontal: screenWidth * 0.05,
    paddingTop: screenHeight * 0.03,
    alignItems: 'center',
  },
  list: { width: '100%' },
  dateContainer: {
    backgroundColor: '#222222',
    marginBottom: screenHeight * 0.015,
    padding: screenHeight * 0.015,
    borderRadius: 8,
  },
  dateText: {
    color: '#AFB9BD',
    fontSize: 12 * fontScale,
    fontFamily: 'Aeonik-Regular',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: { bottom: screenHeight * 0.1 },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: screenHeight * 0.02,
  },
  filterButton: {
    width: screenHeight * 0.04,
    height: screenHeight * 0.04,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
