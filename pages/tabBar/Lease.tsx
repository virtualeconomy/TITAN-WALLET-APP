import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  BottomTabNavigationProp,
  BottomTabScreenProps,
} from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';

import { ChainID } from '../../js-vsys/src/chain';
import { Addr, LeasingFee, VSYS } from '../../js-vsys/src/model';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import { RootState } from '../../redux/store';
import InfoBox from '@components/InfoBox';
import Button from '@components/Button';
import Dropdown from '@components/Dropdown';
import { TabBarParamList } from './TabBar';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import { useNetInfo } from '@react-native-community/netinfo';
import NoConnection from './NoConnection';
import { useFocusEffect } from '@react-navigation/native';
import DismissKeyboardView from '@components/DismissKeyboardView';
import InputBox, { InputActions, useInputReducer } from '@components/InputBox';

export type NodeData = {
  nodeName: string;
  nodeAddress: string;
  isFull: boolean
};

const Timer = (props: {
  navigation: BottomTabNavigationProp<TabBarParamList, 'Lease'>;
}) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    setTime(new Date());
    let interval = setInterval(() => {
      if (props.navigation.getState().index !== 2)
        return () => clearInterval(interval);
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return <Text style={styles.textInfo}>{time.toLocaleString()}</Text>;
};

const LeaseScreen = (props: BottomTabScreenProps<TabBarParamList, 'Lease'>) => {
  const chainType = useSelector((state: RootState) => state.chain.type);
  const account = useSelector(getAccount, shouldKeepPreviousValue)!;

  const [amount, amountDispatch] = useInputReducer();
  const [availableBalance, setAvailableBalance] = useState(0);
  const [totalBalance, setTotalBalance] = useState(0);
  const [nodeList, setNodeList] = useState<NodeData[]>([]);
  const [selectedNode, setSelectedNode] = useState<NodeData>({
    nodeAddress: '',
    nodeName: '',
    isFull: false
  });

  const fee = LeasingFee.default().amount!;

  useEffect(() => {
    if (+amount.value === 0) return;
    if (isNaN(+amount.value))
      amountDispatch({
        type: InputActions.SET_ERROR,
        payload: 'Invalid amount.',
      });
    if (+amount.value + +fee > availableBalance)
      amountDispatch({
        type: InputActions.SET_ERROR,
        payload: 'Insufficient funds.',
      });
  }, [amount.value]);

  const getNodeAddresses = async () => {
    const url =
      chainType === 'M'
        ? 'https://vsysrate.com/api/superNodesDetail'
        : 'https://test.vsysrate.com/api/superNodesDetail';
    try {
      const response = await fetch(url);
      return await response.json();
    } catch (e) {
      console.log('fetch node list failed', e);
    }
  };

  useEffect(() => {
    getNodeAddresses().then((res) => {
      const nodes: NodeData[] = [];
      res.data.forEach((nodeInfo: { name: string; Address: string, capacity: any, LeaseInBalance: any }) => {
        try {
          const addr = new Addr(nodeInfo.Address);
          const chainID =
            chainType === 'M'
              ? new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
              : new ChainID('TEST_NET', ChainID.elems.TEST_NET);
          if (addr.chainId.equals(chainID))
            nodes.push({
              nodeName: nodeInfo.name,
              nodeAddress: nodeInfo.Address,
              isFull: nodeInfo.capacity - nodeInfo.LeaseInBalance <= 0
            });
        } catch { }
      });
      setNodeList(nodes);
      setSelectedNode(nodes.find((item) => !item.isFull) || nodes[0] || {
        nodeAddress: '',
        nodeName: '',
        isFull: false
      });
    });
  }, [chainType]);

  const fetchBalance = async () => {
    let balance = (await account.api.addr.getBalanceDetails(
      account.addr.data
    )) as { available: number; regular: number };
    setAvailableBalance(balance.available / VSYS.UNIT);
    setTotalBalance(balance.regular / VSYS.UNIT);
  };

  useFocusEffect(
    useCallback(() => {
      fetchBalance();
    }, [account])
  );

  useEffect(() => {
    fetchBalance();
  }, [account]);

  return (
    <DismissKeyboardView>
      <View style={styles.containerMain}>
        <Text style={typography.title1}>Minting</Text>
        <View style={styles.container}>
          <Text style={typography.title2}>Lease Amount:</Text>
          <InputBox
            keyboardType="decimal-pad"
            state={amount}
            dispatch={amountDispatch}
            placeholder={'0.00'}>
            <TouchableOpacity
              onPress={() => {
                amountDispatch({
                  type: InputActions.SET_VALUE,
                  payload: (availableBalance > +fee
                    ? availableBalance - +fee
                    : 0
                  ).toString(),
                });
              }}>
              <Text style={styles.maxButton}>MAX</Text>
            </TouchableOpacity>
          </InputBox>
          <Text style={styles.textSecondary}>
            Available Balance: {availableBalance} VSYS
          </Text>
          <Text style={styles.textSecondary}>
            Currently Leased Out: {totalBalance - availableBalance} VSYS
          </Text>
        </View>
        <View style={[styles.container, { zIndex: 1 }]}>
          <Text style={typography.title2}>To:</Text>
          <Dropdown
            data={nodeList}
            selected={selectedNode}
            setSelected={setSelectedNode}
            modalHeight={nodeList.length}
          />
          <Text style={styles.textSecondary}>
            Transaction Fee: {fee?.toString()} VSYS
          </Text>
        </View>
        <View style={styles.container}>
          <Text style={typography.title2}>Lease Summary</Text>
          <InfoBox
            text="Lease Amount"
            styleView={{ height: (screenHeight * 60) / 873 }}
            ElemRight={() => (
              <Text style={styles.textInfo}>{+amount.value} VSYS</Text>
            )}
          />
          <InfoBox
            text="Transaction Fee"
            styleView={{ height: (screenHeight * 60) / 873 }}
            ElemRight={() => (
              <Text style={styles.textInfo}>{fee?.toString()} VSYS</Text>
            )}
          />
          <InfoBox
            text="Time"
            styleView={{ height: (screenHeight * 60) / 873 }}
            ElemRight={() => <Timer navigation={props.navigation} />}
          />
        </View>
        <View style={styles.termsContainer}>
          <Text style={typography.title3}>
            By clicking on Lease, you agree to the
          </Text>
          <Text style={[typography.title3, { fontFamily: 'Aeonik-Bold' }]}>
            Terms of Service of Titan Extension
          </Text>
        </View>
        <Button
          style={styles.button}
          onPress={() => {
            if (+amount.value === 0) {
              amountDispatch({
                type: InputActions.SET_ERROR,
                payload: 'Please, enter the amount.',
              });
            }
            else if (+amount.value + +fee <= availableBalance) {
              const lease = account.lease(
                selectedNode.nodeAddress,
                +amount.value
              ) as Promise<object>;
              lease.then(() => {
                setAvailableBalance((prev) => prev - +amount.value - +fee);
                setTotalBalance((prev) => prev - +fee);
                amountDispatch({ type: InputActions.SET_VALUE, payload: '' });
              });
            }
          }}>
          Lease
        </Button>
      </View>
    </DismissKeyboardView>
  );
};

const Lease = (props: BottomTabScreenProps<TabBarParamList, 'Lease'>) => {
  const netInfo = useNetInfo();
  
 if (netInfo.isConnected === false) {
    return <NoConnection />;
  }

  return <LeaseScreen {...props} />;
};

export default Lease;

const styles = StyleSheet.create({
  containerMain: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    alignItems: 'center',
    paddingTop: screenHeight * 0.03,
    paddingHorizontal: screenHeight * 0.03,
  },
  container: {
    marginTop: (screenHeight * 12) / 873,
    width: '100%',
  },
  termsContainer: { padding: (screenHeight * 18) / 873 },
  textInfo: {
    fontSize: fontScale * 14,
    fontFamily: 'Aeonik-Bold',
    color: '#FFFFFF',
  },
  maxButton: {
    color: '#00A0C8',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
  textSecondary: {
    fontSize: fontScale * 14,
    fontFamily: 'Aeonik-Regular',
    color: '#989898',
    marginTop: (screenHeight * 6) / 873,
    marginBottom: (screenHeight * 2) / 873,
  },
  button: {
    alignSelf: 'center',
    position: 'absolute',
    bottom: '2%',
  },
});
