import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { StackScreenProps } from '@react-navigation/stack';
import WebView from 'react-native-webview';
import { useNetInfo } from '@react-native-community/netinfo';
import { useDispatch, useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';

import { screenHeight, screenWidth } from '@assets/utils';
import BackSVG from '@assets/pics/browserLeft.svg';
import ForwardSVG from '@assets/pics/browserRight.svg';
import AddSVG from '@assets/pics/plus.svg';
import {
  addToFavorites,
  addToTrusted,
  removeFromFavorites,
} from '../../redux/slices/browserSlice';
import store, { RootState } from '../../redux/store';
import { RequestParams, resolveRequest } from './inpage';
import SearchBar from '@components/SearchBar';
import { MainStackParamList } from '../main/Main';
import { getAccount, shouldKeepPreviousValue } from '../../utils/getters';
import BrowserTransferModal from './BrowserTransferModal';
import BrowserConnectModal from './BrowserConnectModal';
import NoConnection from './NoConnection';

const BrowserTab = (
  props: StackScreenProps<MainStackParamList, 'BrowserTab'>
) => {
  const browser = useRef<WebView>(null);
  const account = useSelector(getAccount, shouldKeepPreviousValue);
  const favourites = useSelector(
    (state: RootState) => state.browser.favourites
  );

  const [searchText, setSearchText] = useState('');
  const [canGoForward, setCanGoForward] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isFavourite, setIsFavourite] = useState(false);
  const [url, setURL] = useState('');
  const [baseURL, setBaseURL] = useState('');
  const [title, setTitle] = useState('');
  const [progress, setProgress] = useState(0);
  const [connectShown, setConnectShown] = useState(false);
  const [transferType, setTransferType] = useState<
    'send' | 'sendNFT' | 'depositToken' | 'withdrawToken'
  >();
  const [requestParams, setRequestParams] = useState<RequestParams>();
  const transferConfirmed = useRef(false);
  const intervalRef = useRef<NodeJS.Timeout>();

  const networkInfo = useNetInfo();
  const dispatch = useDispatch();

  const js = `
    class vsys extends EventTarget {
      constructor() {
        super();
        this.isInstalled = true;
      }
      request(data) {
        window.ReactNativeWebView.postMessage(JSON.stringify(data)); 
        return new Promise((resolve, reject) => {
          let interval = setInterval(() => {
            if(resolution) {            
              resolve(resolution);
              resolution = null;
              clearInterval(interval)
            }
          }, 100);
        });
      }
    }
    window.vsys = new vsys();
  `;
  const parseURL = async (inputURL: string) => {
    const prefixes = ['', 'https://www.', 'https://', 'http://'];
    for (const prefix of prefixes) {
      try {
        const response = await fetch(prefix + inputURL, { method: 'HEAD' });
        if (response.ok) return prefix + inputURL;
      } catch {}
    }
    return `https://www.google.com/search?q=${inputURL}&sourceid=chrome-mobile&ie=UTF-8`;
  };

  useEffect(() => setSearchText(baseURL), [baseURL, props.route.params.url]);

  useEffect(() => setIsFavourite(baseURL in favourites), [baseURL, favourites]);

  useEffect(() => {
    if (!connectShown && !(baseURL in store.getState().browser.trusted)) {
      browser.current?.injectJavaScript(
        `(function() {
          resolution = {
            message: 'User denied the website access extension wallet',
            result: false
          };
        })()`
      );
      clearInterval(intervalRef.current);
    }
  }, [connectShown]);

  useEffect(() => {
    if (!transferType && !transferConfirmed.current) {
      browser.current?.injectJavaScript(
        `(function() {
          resolution = {
            message: 'User denied the action',
            result: false
          };
        })()`
      );
      clearInterval(intervalRef.current);
    }
  }, [transferType]);

  useEffect(() => {
    const inputURL = encodeURI(props.route.params.url);
    parseURL(inputURL).then((url) => setURL(url));
  }, [props.route.params.url]);

  return (
    <SafeAreaView style={styles.container}>
      <SearchBar
        browser={browser}
        searchText={searchText}
        setSearchText={setSearchText}
        onEnter={() => props.navigation.setParams({ url: searchText.trim() })}
        navigation={props.navigation}
      />
      {networkInfo.isConnected !== false ? (
        <>
          <View
            style={{
              height: 3,
              width: screenWidth * progress,
              backgroundColor:
                progress > 0 && progress < 1 ? '#01A0C7' : undefined,
            }}
          />
          {account && (
            <>
              <BrowserConnectModal
                visible={connectShown}
                onAllow={() => {
                  dispatch(addToTrusted({ [baseURL]: title }));
                  setConnectShown(false);
                }}
                onRequestClose={() => setConnectShown(false)}
                address={account.addr.data}
                baseURL={baseURL}
              />

              <BrowserTransferModal
                visible={!!transferType}
                onConfirm={() => {
                  transferConfirmed.current = true;
                  setTransferType(undefined);
                }}
                transferType={transferType!}
                onRequestClose={() => setTransferType(undefined)}
                amount={requestParams?.amount}
                contractId={requestParams?.contractId}
                publicKey={account.keyPair.pub.data}
                recipient={requestParams?.recipient}
                description={requestParams?.description}
                tokenId={requestParams?.tokenId}
              />
            </>
          )}

          {url !== '' ? (
            <WebView
              setSupportMultipleWindows={false}
              allowsInlineMediaPlayback={true}
              injectedJavaScriptBeforeContentLoaded={`${js}`}
              onLoadProgress={(state) => {
                if (Platform.OS === 'android') {
                  setCanGoBack(state.nativeEvent.canGoBack);
                  setCanGoForward(state.nativeEvent.canGoForward);
                }
                setProgress(state.nativeEvent.progress);
              }}
              onLoadEnd={(state) => {
                if (Platform.OS === 'ios') {
                  setCanGoBack(state.nativeEvent.canGoBack);
                  setCanGoForward(state.nativeEvent.canGoForward);
                }
                setTitle(state.nativeEvent.title);
                browser.current?.injectJavaScript(
                  `(function() {
                    window.ReactNativeWebView.postMessage
                    (JSON.stringify(window.location));
                  })();`
                );
              }}
              onMessage={(message) => {
                const data = JSON.parse(message.nativeEvent.data);
                if (data.method) {
                  if (!connectShown && !transferType)
                    setRequestParams(data.params);
                  const transferMethods = [
                    'depositToken',
                    'withdrawToken',
                    'send',
                    'sendNFT',
                  ];

                  //check whether the website is trusted
                  //show the modal if not
                  if (
                    data.method !== 'info' &&
                    !(baseURL in store.getState().browser.trusted)
                  )
                    setConnectShown(true);

                  //show the modal if a transfer is requested
                  if (transferMethods.includes(data.method))
                    setTransferType(data.method);

                  //wait for user's confirmation
                  clearInterval(intervalRef.current);
                  intervalRef.current = setInterval(() => {
                    if (
                      (transferConfirmed.current &&
                        transferMethods.includes(data.method)) ||
                      (!transferMethods.includes(data.method) &&
                        baseURL in store.getState().browser.trusted) ||
                      data.method === 'info'
                    ) {
                      const resolution = resolveRequest({
                        method: data.method,
                        params: data.params,
                      });
                      resolution.then((res) => {
                        browser.current?.injectJavaScript(
                          `(function() {
                          resolution = ${JSON.stringify(res)};
                        })()`
                        );
                      });
                      clearInterval(intervalRef.current);
                    }
                  }, 100);
                  transferConfirmed.current = false;
                } else {
                  const responseURL = data.origin;
                  setBaseURL(responseURL);
                }
              }}
              ref={browser}
              source={{ uri: url }}
            />
          ) : (
            <View style={styles.container}></View>
          )}
        </>
      ) : (
        <NoConnection />
      )}
      <View style={styles.bottomToolBar}>
        <TouchableOpacity
          onPress={() => browser.current!.goBack()}
          disabled={!canGoBack}>
          <BackSVG color={canGoBack ? '#8A8A8A' : '#383838'} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => browser.current!.goForward()}
          disabled={!canGoForward}>
          <ForwardSVG color={canGoForward ? '#8A8A8A' : '#383838'} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            if (baseURL === '') return;
            if (!(baseURL in favourites))
              dispatch(addToFavorites({ [baseURL]: title }));
            else dispatch(removeFromFavorites(baseURL));
          }}>
          <AddSVG color={isFavourite ? '#01A0C7' : '#8A8A8A'} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default BrowserTab;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#222222' },
  bottomToolBar: {
    height: screenHeight * 0.06,
    backgroundColor: '#222222',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
});
