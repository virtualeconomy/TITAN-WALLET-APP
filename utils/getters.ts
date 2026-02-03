import { Account } from '../js-vsys/src/account';
import { Chain, ChainID } from '../js-vsys/src/chain';
import { NodeAPI } from '../js-vsys/src/api';
import { Addr, PriKey, PubKey } from '../js-vsys/src/model';
import { RootState } from '../redux/store';

export const getAccount = (state: RootState, nonce?: number) => {
  if (state.wallet.accounts && state.wallet.accounts.length !== 0) {
    if (!nonce && nonce !== 0)
      nonce = state.wallet.accounts[state.wallet.selectedAccount].nonce;
    const url =
      state.chain.type === 'M'
        ? state.chain.urlMainnet
        : state.chain.urlTestnet;
    const chain = new Chain(
      NodeAPI.new(url),
      state.chain.type === 'M'
        ? new ChainID('MAIN_NET', ChainID.elems.MAIN_NET)
        : new ChainID('TEST_NET', ChainID.elems.TEST_NET)
    );
    const accounts =
      state.chain.type === 'M'
        ? state.onload.accountsMainnet
        : state.onload.accountsTestnet;
    if (accounts.length !== 0) {
      const accountData = accounts[nonce];
      return new Account(
        chain,
        new PriKey(accountData.pri),
        new PubKey(accountData.pub)
        // new Addr(accountData.addr)
      );
    }
  }
};

export const shouldKeepPreviousValue = (
  previous: Account | undefined,
  current: Account | undefined
) => {
  if (!current) return true;
  else
    return (
      previous!.addr.data === current.addr.data &&
      previous?.api.sess.host === current.api.sess.host
    );
};
