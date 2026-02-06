import {
  Clipboard,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  fontScale,
  screenHeight,
  screenWidth,
  typography,
} from '@assets/utils';
import store from '../redux/store';
import Identicon from './Identicon';
import { getAccount, shouldKeepPreviousValue } from '../utils/getters';
import DismissKeyboardView from './DismissKeyboardView';
import { addTimeout, countDown, showPopup } from '../redux/slices/popupSlice';

const Header = (props: { onClick: () => void }) => {
  const dispatch = useDispatch();
  let accName = ''
  if(store.getState().wallet.accounts[store.getState().wallet.selectedAccount]){
    const accountObj = store.getState().wallet.accounts[store.getState().wallet.selectedAccount];
    if(accountObj && accountObj.name) {
      accName = accountObj.name;
    }
  } 

  const account = useSelector(getAccount, shouldKeepPreviousValue)!;
  const address = account.addr.data;
  const insets = useSafeAreaInsets();

  return (
    <DismissKeyboardView>
      <View
        style={[
          styles.containerMain,
          {
            height: screenHeight * 0.08 + insets.top,
            paddingTop: insets.top + screenHeight * 0.02,
          },
        ]}>
        <>
          <View style={{ width: (screenWidth * 45) / 400 }}></View>
          <View
            style={{
              alignItems: 'center',
            }}>
            <Text style={typography.title2}>{accName} </Text>
            <TouchableOpacity
              onPress={() => {
                Clipboard.setString(address);
                dispatch(
                  showPopup({
                    message: 'Address has been copied!',
                    type: 'success',
                  })
                );
                dispatch(
                  addTimeout(setTimeout(() => dispatch(countDown()), 4000))
                );
              }}>
              <Text style={styles.address}>
                ({address.slice(0, 8) + '...' + address?.slice(-2)})
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableWithoutFeedback onPress={props.onClick}>
            <View>
              <Identicon value={address} size={45} />
            </View>
          </TouchableWithoutFeedback>
        </>
      </View>
    </DismissKeyboardView>
  );
};

export default React.memo(Header);

const styles = StyleSheet.create({
  containerMain: {
    backgroundColor: '#222222',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: '5%',
    paddingBottom: '5%',
    borderBottomColor: '#333333',
    borderBottomWidth: 2,
  },
  address: {
    color: '#868686',
    fontSize: fontScale * 16,
    fontFamily: 'Aeonik-Regular',
  },
});
