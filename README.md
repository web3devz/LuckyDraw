# LuckyDraw 🎲

**Provably Fair On-Chain Lottery System on OneChain — Transparent, Auditable, and Trustless**

LuckyDraw is a decentralized lottery system where every entry and winner selection is recorded on-chain. It ensures complete transparency and fairness by eliminating hidden logic and centralized control.

## 🌐 Overview

Traditional lucky draw systems are opaque — participants cannot verify fairness, and organizers may manipulate outcomes.

LuckyDraw solves this by implementing a **fully on-chain draw mechanism** where:

* **Entries are immutable** → recorded directly on-chain
* **Winner selection is transparent** → based on on-chain randomness
* **Results are verifiable** → anyone can audit the process
* **No intermediaries** → trustless execution

This creates a fair and decentralized system for contests, giveaways, and lotteries.

## ❗ The Problem

* Lack of transparency in traditional draws
* Possibility of manipulation by organizers
* No verifiable audit trail
* Limited trust in centralized systems
* Poor user experience in existing solutions

## 💡 The Solution

LuckyDraw uses blockchain as a **source of truth**. Each draw is a shared on-chain object where:

* Participants enter via transactions
* Entries are recorded immutably
* Winner selection uses on-chain epoch data as a randomness seed
* Results are permanently stored and publicly visible

This ensures a **provably fair and auditable system**.

## ✨ Key Features

* **On-Chain Draw Creation**
  Create public draws as shared objects

* **One Entry Per Wallet**
  Prevent duplicate participation

* **Provably Fair Winner Selection**
  Uses on-chain epoch as randomness seed

* **Full Transparency**
  All participants and winners are visible on-chain

* **Decentralized Participation**
  Anyone can enter without permission

* **Production-Ready UX**
  Smooth and intuitive frontend for real-world usage

## ⚙️ How It Works

1. Organizer creates a draw with a title
2. Participants enter using their wallets
3. Each entry is stored on-chain
4. Organizer triggers winner selection
5. Smart contract selects winner using epoch-based randomness
6. Winner and participant list are permanently recorded

## 📦 Deployed Contract

* **Network:** OneChain Testnet

* **Package ID:**
  `0xf54554a01ad13dd6e63a8c01547f09588a656f7b1502a242eb742bfa424c296f`

* **Explorer Link:**
  [https://onescan.cc/testnet/packageDetail?packageId=0xf54554a01ad13dd6e63a8c01547f09588a656f7b1502a242eb742bfa424c296f](https://onescan.cc/testnet/packageDetail?packageId=0xf54554a01ad13dd6e63a8c01547f09588a656f7b1502a242eb742bfa424c296f)

## 🛠 Tech Stack

**Smart Contract**

* Move (OneChain)

**Frontend**

* React
* TypeScript
* Vite

**Wallet Integration**

* @mysten/dapp-kit

**Network**

* OneChain Testnet

## 🔍 Use Cases

* **Giveaways & Contests**
  Run transparent promotional campaigns

* **Community Engagement**
  Reward active users fairly

* **Event Lotteries**
  Randomly select winners for access or rewards

* **DAO Incentive Systems**
  Distribute rewards in a trustless way

* **Gaming & Raffles**
  Build fair on-chain gaming experiences

## 🚀 Why LuckyDraw Stands Out

* **Provable Fairness** — no hidden logic or manipulation
* **Fully Transparent** — all data visible on-chain
* **Trustless Execution** — no reliance on central authority
* **Simple Yet Powerful Design** — easy to use and integrate
* **Real-World Utility** — applicable across industries
* **Hackathon-Ready Impact** — solves a widely recognized problem

## 🔮 Future Improvements

* Chainlink VRF or advanced randomness integration
* Multi-winner draws
* Entry fees and prize pools
* NFT-based entry tickets
* Automated draw scheduling
* Analytics dashboard for organizers

## ⚙️ Contract API

```move id="n8x3pl"
public fun create_draw(title: vector<u8>, ctx: &mut TxContext)

public fun enter(draw: &mut Draw, ctx: &mut TxContext)

public fun pick_winner(draw: &mut Draw, ctx: &mut TxContext)
```

## 💻 Frontend Setup

```bash id="q4m2zx"
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5176
```

Open [http://localhost:5176](http://localhost:5176) in your browser.

## 🔧 Environment Variables

Create `frontend/.env`:

```env id="z9k1xt"
VITE_PACKAGE_ID=0xf54554a01ad13dd6e63a8c01547f09588a656f7b1502a242eb742bfa424c296f
```

## 🎯 UX Highlights

* **Your Created Draws Dropdown**
  Automatically fetches on-chain draws created by the user

* **Shareable Draw Links**
  Easily share draws using URL-based IDs

* **Dynamic Draw Loading**
  Load draws via query parameter (`?drawId=...`)

* **Zero Address Handling**
  Displays “Not selected” if winner is not yet chosen

* **Responsive UI**
  Optimized for both desktop and mobile devices

## 📄 License

MIT License