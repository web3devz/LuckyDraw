# LuckyDraw 🎲

Transparent on-chain lucky draws on OneChain. Every entry and winner selection is recorded on-chain — provably fair, fully auditable.

## Deployed Contract

- **Package:** [`0xf54554a01ad13dd6e63a8c01547f09588a656f7b1502a242eb742bfa424c296f`](https://onescan.cc/testnet/packageDetail?packageId=0xf54554a01ad13dd6e63a8c01547f09588a656f7b1502a242eb742bfa424c296f)
- **Network:** OneChain Testnet

## Features
- Create draws with a title (shared object, anyone can enter)
- One entry per wallet address
- Organizer picks winner using on-chain epoch as random seed
- Full participant list and winner visible on-chain

## Contract API
```move
public fun create_draw(title: vector<u8>, ctx: &mut TxContext)
public fun enter(draw: &mut Draw, ctx: &mut TxContext)
public fun pick_winner(draw: &mut Draw, ctx: &mut TxContext)
```

## Setup
```bash
cd frontend && npm install && npm run dev
```
`frontend/.env`: `VITE_PACKAGE_ID=<package_id>`

## License
MIT
