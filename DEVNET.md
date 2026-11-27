# Devnet deployment

Everything here is **devnet**: the coins have no value. Explorer links use
<https://explorer.solana.com/?cluster=devnet>.

| What | Address |
|---|---|
| **Escrow program** (goes in the submission form) | `BjJzLDgxscRjh77V11NXFHspBt1HDgRY9nygrCoXqmsJ` |
| Config PDA `["config"]` | `9QcrqFTpwRkbvz1EnzzDgdDnZ86F4pQg3DpMHaod1e4Z` |
| Vault PDA `["vault"]` (holds all escrowed dNGN) | `DDJNndkH8dUrACi5q3w7iJMpEF2GzaRe2vQrLBjkWyct` |
| Demo Naira (dNGN) mint, 0 decimals, 1 dNGN = ₦1 | `DMk1YJzjqnJeo7Sppg3tSMqdMeWihYUGwJPVjcYm8UGd` |
| Arbiter (referee). **Demo key, public on purpose** | `FKmTuv2DZPGxBKeeNn7WMvhETNbHHNdq7EFfcRQqpapz` |
| Demo shop (seller for every demo order) | `Cdrt7eXUDhm35yVPV31q5dfAVJsVoZQjZEQRyjxsH5Qk` |
| Demo bank (dNGN mint authority, pays visitor fees) | `EAdHorrseFUf292Q6jzEm4cqVy1kH5JrCjRovEYFWZuT` |
| Deployer / upgrade authority | `Fza6UsPUKFVdyt7QNCbNk7jv1pKKCYmssDGRdJKVb7Vd` |

Program deployed and initialized on 27 Nov 2026.

- Initialize tx: `2F68ZX2W5CHHkuBGKZ8rLexBdv5bTzz5diYg2Db66WYAyWyDZZm6awjX5QTW3YC2Ac1Yv4b8Q5BR2BKGc4PaRh84`
- The IDL is published on-chain, so explorers decode the program's instructions.

## Keys

The private keys live only inside WSL (`~/.config/solana/`, with copies in
`~/.config/solana/backup/`). They are never committed: `.gitignore` blocks
`*-keypair.json` and `keys/`. Losing the deployer key means the program can
never be upgraded.

## Known limitation

`initialize` can be called by anyone until it has run once. It ran right
after deploy, so this deployment is safe. On mainnet, `initialize` would also
check that the signer is the program's upgrade authority (via its
ProgramData account), so nobody could front-run the setup.

## Rebuild and test

```bash
anchor build
cargo test        # 36 tests, LiteSVM
anchor deploy --provider.cluster devnet
```
