import * as md from '../../js-vsys/src/model';
import * as tx from '../../js-vsys/src/tx_req';
import * as de from '../../js-vsys/src/data_entry';
import * as ctrt from '../../js-vsys/src/contract/ctrt';
import * as node from '../../js-vsys/src/api';
import * as ch from '../../js-vsys/src/chain';
import store from '../../redux/store';

import { NFTCtrt } from '../../js-vsys/src/contract/nft_ctrt';
import { TokCtrtWithoutSplit } from '../../js-vsys/src/contract/tok_ctrt_no_split';
import { SysCtrt } from '../../js-vsys/src/contract/sys_ctrt';
import { LockCtrt } from '../../js-vsys/src/contract/lock_ctrt';

import { getAccount } from '../../utils/getters';
import { addMainToken, addTestToken } from '../../redux/slices/tokenSlice';

const methodType = [
  'address',
  'addToken',
  'amount',
  'depositToken',
  'execContractFunc',
  'info',
  'lockToken',
  'publicKey',
  'regContract',
  'send',
  'sendNFT',
  'signContent',
  'tokenAmount',
  'watchedTokens',
  'withdrawToken',
];

export type RequestParams = {
  amount?: number;
  contractId?: string;
  description?: string;
  recipient?: string;
  tokenId?: string;
  functionIndex?: number;
  functionData?: string;
  tokenSymbol?: string;
  attachment?: string;
  lockTime?: number;
};

export const resolveRequest = async (data: {
  method: string;
  params: RequestParams;
}) => {
  const account = getAccount(store.getState())!;
  const chainID =
    store.getState().chain.type === 'M'
      ? new ch.ChainID('MAIN_NET', ch.ChainID.elems.MAIN_NET)
      : new ch.ChainID('TEST_NET', ch.ChainID.elems.TEST_NET);
  const url =
    store.getState().chain.type === 'M'
      ? store.getState().chain.urlMainnet
      : store.getState().chain.urlTestnet;
  const api = node.NodeAPI.new(url);

  //check whether the request is valid
  let { method, params } = data;
  if (!data || !method) {
    return {
      message: 'invalid data!',
      result: false,
    };
  }
  if (!methodType.includes(method)) {
    return {
      message: 'invalid method!',
      result: false,
    };
  }

  const resolved = { message: 'OK', result: true };

  if (method === 'info') {
    return {
      ...resolved,
      name: 'Titan Wallet Mobile',
      network: store.getState().chain.type === 'M' ? 'Mainnet' : 'Testnet',
      version: '0.0.1',
    };
  }

  if (method === 'address') {
    return {
      ...resolved,
      address: account.addr.data,
    };
  }

  if (method === 'addToken') {
    const info = (await api.ctrt.getTokInfo(params.tokenId!)) as {
      contractId: string;
      max: number;
      unity: number;
      description: string;
    };
    const tokenInfo = {
      name: '',
      token_id: params.tokenId,
      ticker: params.tokenSymbol!,
      contract_id: info.contractId,
      logo: '',
      max_supply: info.max,
      unity: info.unity,
      description: info.description,
    };
    if (store.getState().chain.type === 'M')
      store.dispatch(addMainToken(tokenInfo));
    else store.dispatch(addTestToken(tokenInfo));
    return { ...resolved };
  }

  if (method === 'depositToken' || method === 'withdrawToken') {
    const contractInfo = (await api.ctrt.getCtrtInfo(params.contractId!)) as {
      info: { data: string }[];
    };
    const tokenId = contractInfo.info[1].data;

    //VSYS
    if (
      tokenId ===
      (store.getState().chain.type === 'M'
        ? md.TokenID.MAINNET_VSYS_TOK_ID
        : md.TokenID.TESTNET_VSYS_TOK_ID)
    ) {
      const sysCtrt = new SysCtrt(
        store.getState().chain.type === 'M'
          ? SysCtrt.MAINNET_CTRT_ID
          : SysCtrt.TESTNET_CTRT_ID,
        new ch.Chain(api, chainID)
      );
      const transactionInfo = (
        method === 'depositToken'
          ? await sysCtrt.deposit(account, params.contractId!, params.amount!)
          : await sysCtrt.withdraw(account, params.contractId!, params.amount!)
      ) as { id: string };
      return { ...resolved, transactionId: transactionInfo.id };
    }

    //Other token
    else {
      const tokenContractId = await new md.TokenID(tokenId).getCtrtId();
      const tokenCtrt = new TokCtrtWithoutSplit(
        tokenContractId.data,
        new ch.Chain(api, chainID)
      );
      const transactionInfo = (
        method === 'depositToken'
          ? await tokenCtrt.deposit(account, params.contractId!, params.amount!)
          : await tokenCtrt.withdraw(
              account,
              params.contractId!,
              params.amount!
            )
      ) as { id: string };
      return { ...resolved, transactionId: transactionInfo.id };
    }
  }

  if (method === 'execContractFunc') {
    class FuncIdx extends ctrt.FuncIdx {
      static elems = {
        EXECUTE: params.functionIndex!,
      };
      static _ = this.createElems();
    }
    account.executeContractImpl(
      new tx.ExecCtrtFuncTxReq(
        new md.CtrtID(params.contractId),
        new FuncIdx('EXECUTE', FuncIdx.elems.EXECUTE),
        de.DataStack.deserialize(new md.B58Str(params.functionData!).bytes),
        md.VSYSTimestamp.now(),
        new md.Str(params.attachment!),
        md.ExecCtrtFee.default()
      )
    );
    return {
      ...resolved,
    };
  }

  if (method === 'amount') {
    return {
      ...resolved,
      address: account.addr.data,
      amount: (await account.getBal()).amount,
    };
  }

  if (method === 'lockToken') {
    const lockCtrt = new LockCtrt(
      params.contractId!,
      new ch.Chain(api, chainID)
    );
    const transactionInfo = (await lockCtrt.lock(
      account,
      params.lockTime!
    )) as { id: string };
    return {
      ...resolved,
      transactionId: transactionInfo.id,
    };
  }

  if (method === 'publicKey') {
    return {
      ...resolved,
      address: account.addr.data,
      publicKey: account.keyPair.pub.data,
    };
  }

  if (method === 'tokenAmount') {
    const resp = (await api.ctrt.getTokBal(
      account.addr.data,
      params.tokenId!
    )) as { balance: number; unity: number };
    const amount = resp.balance / resp.unity;
    return {
      ...resolved,
      address: account.addr.data,
      tokenId: params.tokenId,
      amount,
    };
  }

  if (method === 'watchedTokens') {
    type tokenList = {
      tokenId: string;
      contractId: string;
      contractType: string;
    }[];
    const res: {
      token: tokenList;
    } = {
      ...resolved,
      token: [],
    };
    const tokens =
      store.getState().chain.type === 'M'
        ? store.getState().tokens.tokenListMain
        : store.getState().tokens.tokenListTest;
    for (const token of tokens) {
      const tokenInfo = (await api.ctrt.getTokInfo(token.token_id)) as {
        contractId: string;
      };
      const contractInfo = (await api.ctrt.getCtrtInfo(
        tokenInfo.contractId
      )) as { type: string };
      const data = {
        tokenId: token.token_id,
        contractId: tokenInfo.contractId,
        contractType: contractInfo.type,
      };
      res.token.push(data);
    }
    return res;
  }

  if (method === 'send') {
    //VSYS
    if (
      params.tokenId ===
        (store.getState().chain.type === 'M'
          ? md.TokenID.MAINNET_VSYS_TOK_ID
          : md.TokenID.TESTNET_VSYS_TOK_ID) ||
      params.tokenId === ''
    ) {
      const transactionInfo = (await account.pay(
        params.recipient!,
        params.amount!
      )) as { id: string };
      return {
        ...resolved,
        transactionId: transactionInfo.id,
      };
    }

    //Other token
    else {
      const tokenInfo = (await api.ctrt.getTokInfo(params.tokenId!)) as {
        contractId: string;
      };
      const contract = new TokCtrtWithoutSplit(
        tokenInfo.contractId,
        new ch.Chain(api, chainID)
      );
      const transactionInfo = (await contract.send(
        account,
        params.recipient!,
        params.amount!
      )) as { id: string };
      return {
        ...resolved,
        transactionId: transactionInfo.id,
      };
    }
  }

  if (method === 'sendNFT') {
    const tokenInfo = (await api.ctrt.getTokInfo(params.tokenId!)) as {
      contractId: string;
    };
    const contract = new NFTCtrt(
      tokenInfo.contractId,
      new ch.Chain(api, chainID)
    );
    const transactionInfo = (await contract.send(
      account,
      params.recipient!,
      new md.TokenID(params.tokenId).getTokIdx().data
    )) as { id: string };

    return {
      ...resolved,
      transactionId: transactionInfo.id,
    };
  }
};
