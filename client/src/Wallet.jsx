import server from "./server";
import { useEffect, useState } from "react";

function Wallet({ address, balance, setBalance }) {
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    async function loadWallet() {
      try {
        const { data } = await server.get(`balance/${address}`);
        setBalance(data.balance);
        setNonce(data.nonce);
      } catch {
        setBalance(0);
        setNonce(0);
      }
    }

    loadWallet();
    window.addEventListener("wallet:changed", loadWallet);
    return () => window.removeEventListener("wallet:changed", loadWallet);
  }, [address, setBalance]);

  return (
    <div className="container wallet">
      <h1>Your Wallet</h1>
      <p className="address">Address: {address}</p>
      <div className="balance">Balance: {balance}</div>
      <div className="balance">Nonce: {nonce}</div>
    </div>
  );
}

export default Wallet;
