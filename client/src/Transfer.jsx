import { useState } from "react";
import server from "./server";
import * as secp from 'ethereum-cryptography/secp256k1';
import { keccak256 } from "ethereum-cryptography/keccak";
import { toHex, utf8ToBytes } from "ethereum-cryptography/utils";

function Transfer({ address, privateKey, setBalance }) {
  const [sendAmount, setSendAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [status, setStatus] = useState("");
  const [payload, setPayload] = useState("");

  const setValue = (setter) => (evt) => setter(evt.target.value);

  async function transfer(evt) {
    evt.preventDefault();

    try {
      setStatus("");
      const amount = Number(sendAmount);
      if (!Number.isInteger(amount) || amount <= 0) {
        throw new Error("Amount must be a positive integer.");
      }
      if (!/^0x[0-9a-fA-F]{40}$/.test(recipient)) {
        throw new Error("Recipient must be a valid 20-byte address.");
      }

      const nonceResponse = await server.get(`nonce/${address}`);
      const nonce = nonceResponse.data.nonce;
      const chainId = nonceResponse.data.chainId;
      const transaction = {
        chainId,
        sender: address,
        recipient: recipient.toLowerCase(),
        amount,
        nonce,
      };
      const payload = JSON.stringify(transaction);
      const msgHash = keccak256(utf8ToBytes(payload));
      const [signature, recovery] = await secp.sign(msgHash, privateKey, {
        recovered: true,
        der: false
      });

      const response = await server.post(`send`, {
        ...transaction,
        signature: {
          signature: toHex(signature),
          recovery
        }
      });

      setBalance(response.data.balance);
      window.dispatchEvent(new Event("wallet:changed"));
      setPayload(payload);
      setStatus("Transaction signed and accepted.");
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || "Transfer failed.");
    }
  }

  return (
    <form className="container transfer" onSubmit={transfer}>
      <h1>Send Transaction</h1>

      <label>
        Send Amount
        <input
          placeholder="1, 2, 3..."
          value={sendAmount}
          onChange={setValue(setSendAmount)}
        ></input>
      </label>

      <label>
        Recipient
        <input
          placeholder="0x + 40 hexadecimal characters"
          value={recipient}
          onChange={setValue(setRecipient)}
        ></input>
      </label>

      <input type="submit" className="button" value="Transfer" />
      {status && <p role="status">{status}</p>}
      {payload && (
        <details className="payload-details">
          <summary>Ver payload firmado</summary>
          <code>{payload}</code>
        </details>
      )}
    </form>
  );
}

export default Transfer;
