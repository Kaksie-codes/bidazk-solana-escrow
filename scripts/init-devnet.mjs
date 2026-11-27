// One-time setup of the deployed escrow program on devnet: fixes the arbiter
// and the settlement mint (dNGN) and creates the vault.
//
// Usage (inside WSL):
//   node scripts/init-devnet.mjs <payer-keypair.json> <arbiter-pubkey> <mint-pubkey>
//
// Builds the instruction from the IDL by hand, so it needs only web3.js.

import { readFileSync } from "node:fs";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";

const idl = JSON.parse(
  readFileSync(new URL("../target/idl/bidazk_escrow.json", import.meta.url)),
);
const PROGRAM_ID = new PublicKey(idl.address);
const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");

const [payerPath, arbiterArg, mintArg] = process.argv.slice(2);
if (!payerPath || !arbiterArg || !mintArg) {
  console.error("usage: init-devnet.mjs <payer-keypair.json> <arbiter-pubkey> <mint-pubkey>");
  process.exit(1);
}

const payer = Keypair.fromSecretKey(
  Uint8Array.from(JSON.parse(readFileSync(payerPath, "utf8"))),
);
const arbiter = new PublicKey(arbiterArg);
const mint = new PublicKey(mintArg);
const connection = new Connection("https://api.devnet.solana.com", "confirmed");

const [config] = PublicKey.findProgramAddressSync([Buffer.from("config")], PROGRAM_ID);
const [vault] = PublicKey.findProgramAddressSync([Buffer.from("vault")], PROGRAM_ID);

if (await connection.getAccountInfo(config)) {
  console.log("Already initialized. config:", config.toBase58());
  process.exit(0);
}

const init = idl.instructions.find((i) => i.name === "initialize");
const data = Buffer.concat([Buffer.from(init.discriminator), arbiter.toBuffer()]);

const ix = new TransactionInstruction({
  programId: PROGRAM_ID,
  keys: [
    { pubkey: payer.publicKey, isSigner: true, isWritable: true },
    { pubkey: config, isSigner: false, isWritable: true },
    { pubkey: mint, isSigner: false, isWritable: false },
    { pubkey: vault, isSigner: false, isWritable: true },
    { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
    { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
  ],
  data,
});

const sig = await sendAndConfirmTransaction(connection, new Transaction().add(ix), [payer]);
console.log("initialized");
console.log("  tx:     ", sig);
console.log("  config: ", config.toBase58());
console.log("  vault:  ", vault.toBase58());
console.log("  arbiter:", arbiter.toBase58());
console.log("  mint:   ", mint.toBase58());
