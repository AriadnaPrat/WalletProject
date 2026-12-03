const secp = require("ethereum-cryptography/secp256k1");
const { keccak256 } = require("ethereum-cryptography/keccak");
const { utf8ToBytes, hexToBytes } = require("ethereum-cryptography/utils");

const CHAIN_ID = 1;

function serializeTransaction(transaction) {
  return JSON.stringify({
    chainId: CHAIN_ID,
    sender: transaction.sender,
    recipient: transaction.recipient,
    amount: transaction.amount,
    nonce: transaction.nonce,
  });
}

function transactionHash(transaction) {
  return keccak256(utf8ToBytes(serializeTransaction(transaction)));
}

function recoverPublicKey(transaction, signature) {
  if (!signature || typeof signature.signature !== "string") {
    throw new Error("Missing signature");
  }

  const recovery = Number(signature.recovery);
  if (!Number.isInteger(recovery) || recovery < 0 || recovery > 3) {
    throw new Error("Invalid recovery id");
  }

  const sigBytes = hexToBytes(signature.signature);
  if (sigBytes.length !== 64) {
    throw new Error("Invalid signature length");
  }

  return secp.recoverPublicKey(transactionHash(transaction), sigBytes, recovery);
}

function deriveAddress(publicKey) {
  const uncompressed = publicKey.length === 64
    ? new Uint8Array([4, ...publicKey])
    : publicKey;
  const keyBytes = uncompressed.length === 65 ? uncompressed.slice(1) : uncompressed;
  const hash = keccak256(keyBytes);
  return `0x${Buffer.from(hash.slice(-20)).toString("hex")}`;
}

module.exports = {
  CHAIN_ID,
  serializeTransaction,
  transactionHash,
  recoverPublicKey,
  deriveAddress,
};