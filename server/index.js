const { recoverPublicKey, deriveAddress, CHAIN_ID } = require("./keys");
const express = require("express");
const app = express();
const cors = require("cors");
const port = 3042;

app.use(cors());
app.use(express.json());

const balances = {};

const nonces = new Map();

function getNonce(address) {
  if (!nonces.has(address)) {
    nonces.set(address, 0);
  }
  return nonces.get(address);
}

app.get("/balance/:address", (req, res) => {
  const { address } = req.params;
  setInitialBalance(address);
  const balance = balances[address] || 0;
  res.send({ balance, nonce: getNonce(address), chainId: CHAIN_ID });
});

app.get("/nonce/:address", (req, res) => {
  setInitialBalance(req.params.address);
  res.send({ nonce: getNonce(req.params.address), chainId: CHAIN_ID });
});

app.post("/send", (req, res) => {
  const { sender, recipient, amount, signature } = req.body;
  const nonce = req.body.nonce;
  const chainId = req.body.chainId;

  if (!isAddress(sender) || !isAddress(recipient)) {
    return res.status(400).send({ message: "Invalid address!" });
  }
  if (!Number.isInteger(amount) || amount <= 0) {
    return res.status(400).send({ message: "Amount must be a positive integer!" });
  }
  if (!Number.isInteger(nonce) || nonce < 0) {
    return res.status(400).send({ message: "Invalid nonce!" });
  }
  if (chainId !== CHAIN_ID) {
    return res.status(400).send({ message: "Invalid chain ID!" });
  }

  setInitialBalance(sender);
  setInitialBalance(recipient);

  if (nonce !== getNonce(sender)) {
    return res.status(409).send({ message: "Invalid or replayed nonce!" });
  }

  const transaction = { sender, recipient, amount, nonce };
  let recoveredAddress;
  try {
    recoveredAddress = deriveAddress(recoverPublicKey(transaction, signature));
  } catch {
    return res.status(400).send({ message: "Invalid signature!" });
  }

  if (recoveredAddress !== sender.toLowerCase()) {
    return res.status(400).send({ message: "Signer does not match sender!" });
  }

  if (balances[sender] < amount) {
    return res.status(400).send({ message: "Not enough funds!" });
  }

  balances[sender] -= amount;
  balances[recipient] += amount;
  nonces.set(sender, nonce + 1);

  res.send({
    balance: balances[sender],
    nonce: getNonce(sender),
  });
});

function setInitialBalance(address) {
  if (balances[address] === undefined) {
    balances[address] = 100;
  }
}

function isAddress(address) {
  return typeof address === "string"
    && /^0x[0-9a-fA-F]{40}$/.test(address)
    && address.toLowerCase() === address;
}

app.listen(port, () => {
  console.log(`Listening on port ${port}!`);
});
