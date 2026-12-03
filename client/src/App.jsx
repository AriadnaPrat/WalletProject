import Wallet from "./Wallet";
import Transfer from "./Transfer";
import "./App.scss";
import { useState } from "react";
import * as secp from "ethereum-cryptography/secp256k1";
import { keccak256 } from "ethereum-cryptography/keccak";
import { hexToBytes, toHex } from "ethereum-cryptography/utils";

function deriveAddress(privateKey) {
  const publicKey = secp.getPublicKey(privateKey, false);
  const hash = keccak256(publicKey.slice(1));
  return `0x${toHex(hash.slice(-20))}`;
}

function loadPrivateKey() {
  const savedKey = localStorage.getItem("userPrivateKey");
  if (savedKey) {
    const key = hexToBytes(savedKey);
    if (key.length === 32) return key;
  }

  const newKey = secp.utils.randomPrivateKey();
  localStorage.setItem("userPrivateKey", toHex(newKey));
  return newKey;
}

function App() {
  const [balance, setBalance] = useState(0);
  const [privateKey] = useState(loadPrivateKey);
  const [address] = useState(() => deriveAddress(privateKey));

  return (
    <div className="app">
      <Wallet
        balance={balance}
        setBalance={setBalance}
        address={address}
      />
      <Transfer setBalance={setBalance} address={address} privateKey={privateKey} />
    </div>
  );
}

export default App;
