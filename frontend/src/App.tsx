import { useState } from 'react'
import { ConnectButton, useCurrentAccount } from '@mysten/dapp-kit'
import ActiveDraws from './components/ActiveDraws'
import CreateDraw from './components/CreateDraw'
import './App.css'
type Tab = 'draws' | 'create'
export default function App() {
  const account = useCurrentAccount()
  const [tab, setTab] = useState<Tab>('draws')
  const [selectedDrawId, setSelectedDrawId] = useState('')
  return (
    <div className="app">
      <header className="header">
        <div className="header-brand"><span className="logo">🎲</span><div><div className="brand-name">LuckyDraw</div><div className="brand-sub">Transparent On-Chain Draws</div></div></div>
        <ConnectButton />
      </header>
      {!account ? (
        <>
          <section className="hero">
            <div className="hero-badge">Provably Fair</div>
            <h1>Transparent Draws,<br />On-Chain</h1>
            <p className="hero-sub">Create verifiable lucky draws where every entry and winner selection is recorded on-chain. No hidden manipulation — ever.</p>
            <div className="hero-features">
              <div className="feature"><span>🎲</span><span>Provably Fair</span></div>
              <div className="feature"><span>🔍</span><span>Auditable</span></div>
              <div className="feature"><span>🌐</span><span>Transparent</span></div>
              <div className="feature"><span>⚡</span><span>Instant</span></div>
            </div>
          </section>
          <div className="stats-bar">
            <div className="stat-item"><div className="stat-value">0</div><div className="stat-label">Hidden Logic</div></div>
            <div className="stat-item"><div className="stat-value">100%</div><div className="stat-label">Auditable</div></div>
            <div className="stat-item"><div className="stat-value">∞</div><div className="stat-label">Draws</div></div>
            <div className="stat-item"><div className="stat-value">&lt;1s</div><div className="stat-label">Finality</div></div>
          </div>
          <section className="how-section">
            <div className="section-title">How LuckyDraw Works</div>
            <p className="section-sub">Three steps to a fair draw</p>
            <div className="steps-grid">
              <div className="step-card"><div className="step-num">01</div><div className="step-icon">🎪</div><h3>Create Draw</h3><p>Organizer creates a draw with a title. Anyone can enter by connecting their wallet.</p></div>
              <div className="step-card"><div className="step-num">02</div><div className="step-icon">👥</div><h3>Participants Enter</h3><p>Participants enter the draw on-chain. Each address can only enter once.</p></div>
              <div className="step-card"><div className="step-num">03</div><div className="step-icon">🏆</div><h3>Pick Winner</h3><p>Organizer picks a winner using on-chain epoch data as the random seed. Fully verifiable.</p></div>
            </div>
          </section>
        </>
      ) : (
        <div className="dashboard">
          <div className="dashboard-inner">
            <nav className="tabs">
              {(['draws', 'create'] as Tab[]).map(t => (
                <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
                  {t === 'draws' && '🎲 Active Draws'}{t === 'create' && '➕ Create Draw'}
                </button>
              ))}
            </nav>
            <main>
              {tab === 'draws' && <ActiveDraws initialDrawId={selectedDrawId} />}
              {tab === 'create' && (
                <CreateDraw
                  onSuccess={() => setTab('draws')}
                  onCreated={(id) => {
                    setSelectedDrawId(id)
                    setTab('draws')
                  }}
                />
              )}
            </main>
          </div>
        </div>
      )}
      <footer className="footer"><span>LuckyDraw · OneChain Testnet</span><a href="https://onescan.cc/testnet" target="_blank" rel="noreferrer">Explorer ↗</a></footer>
    </div>
  )
}
