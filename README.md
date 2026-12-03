# ECDSA Node

Educational demo of transaction signing with secp256k1/ECDSA.

## Features

- The browser generates and persists a demo private key in `localStorage`.
- It derives a 20-byte Ethereum-style address from the public key.
- The server returns a nonce for replay protection.
- Transactions are canonical JSON payloads containing chain ID, sender, recipient, amount and nonce.
- The server verifies the signature by recovering the public key and deriving the sender address.
- The server validates addresses, amounts, chain ID, nonce and balances.

## Run

```powershell
cd server
npm install
npm start

cd ..\client
npm install
npm run dev
```

Open the Vite URL and send a transaction to another 20-byte `0x...` address.
