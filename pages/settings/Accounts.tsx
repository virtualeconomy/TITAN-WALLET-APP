import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { StackScreenProps } from '@react-navigation/stack';

import { Account } from '../../js-vsys/src/account';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import ThreeDotsSVG from '@assets/pics/threedots.svg';
import store, { RootState } from '../../redux/store';
import Identicon from '@components/Identicon';
import Button from '@components/Button';
import BackButtonLabel from '@components/BackButtonLabel';
import { setSelectedAccount } from '../../redux/slices/walletSlice';
import { SettingsStackParamList } from './SettingsStack';
import { getAccount } from '../../utils/getters';

const Accounts = (
  props: StackScreenProps<SettingsStackParamList, 'Accounts'>
) => {
  const dispatch = useDispatch();
  let accountArray: Account[] = [];
  const [accounts, setAccounts] = useState(accountArray);
  const accountNames = useSelector((state: RootState) => state.wallet.accounts);
  const selected = useSelector(
    (state: RootState) => state.wallet.selectedAccount
  );

  useEffect(() => {
    for (let i = 0; i < accountNames.length; i++) {
      const account = getAccount(store.getState(), accountNames[i].nonce)!;
      accountArray.push(account);
    }
    setAccounts([...accountArray]);
  }, [accountNames]);

  const AccountItem = ({ index, item }: { index: number; item: Account }) => (
    <TouchableOpacity
      style={[
        styles.accButton,
        {
          backgroundColor: selected === index ? '#01A0C7' : '#2A2A2A',
        },
      ]}
      onPress={() => {
        dispatch(setSelectedAccount(index));
      }}>
      <View style={{ flexDirection: 'row' }}>
        <Identicon value={item.addr.data} size={36} style={styles.identicon} />
        <View>
          <Text numberOfLines={1} style={[typography.title2, styles.textWrap]}>
            {accountNames[index]?.name}
          </Text>
          <Text
            style={
              selected === index
                ? styles.textSecondarySelected
                : typography.title3
            }>
            {item.addr.data.slice(0, 12) + '...'}
          </Text>
        </View>
      </View>
      {selected === index ? (
        <TouchableOpacity
          style={styles.editAccount}
          onPress={() => {
            props.navigation.navigate('AccountInfo', {
              name: accountNames[index].name,
              index: index,
              address: item.addr.data,
            });
          }}>
          <ThreeDotsSVG />
        </TouchableOpacity>
      ) : undefined}
    </TouchableOpacity>
  );

  return (
    <View style={styles.drawer}>
      <BackButtonLabel label="My Accounts" navigation={props.navigation} />
      <FlatList
        keyExtractor={(item) => item.addr.data}
        showsVerticalScrollIndicator={false}
        style={styles.accountList}
        data={accounts}
        renderItem={AccountItem}
      />
      <Button
        style={styles.button}
        onPress={() => props.navigation.navigate('AddAccount')}>
        Add Account
      </Button>
    </View>
  );
};

export default Accounts;

const styles = StyleSheet.create({
  drawer: {
    backgroundColor: '#1c1c1c',
    paddingHorizontal: (screenWidth * 16) / 375,
    paddingVertical: screenHeight * 0.05,
    flex: 1,
  },
  accButton: {
    height: screenHeight * 0.07,
    width: '100%',
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    padding: screenWidth * 0.03,
    marginTop: screenHeight * 0.015,
    justifyContent: 'space-between',
  },
  identicon: {
    borderRadius: 50,
    overflow: 'hidden',
    marginRight: screenWidth * 0.03,
  },
  editAccount: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  textSecondarySelected: {
    color: '#E0E0E0',
    fontSize: fontScale * 14,
    fontFamily: 'Aeonik-Regular',
  },
  button: {
    alignSelf: 'center',
    position: 'absolute',
    bottom: '5%',
  },
  accountList: {
    marginTop: screenHeight * 0.015,
    marginBottom: screenHeight * 0.1,
  },
  textWrap: { width: screenWidth * 0.5 },
});
