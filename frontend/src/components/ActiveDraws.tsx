import { useState } from 'react'
import { useCurrentAccount, useSuiClient, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { PACKAGE_ID, txUrl } from '../config/network'

interface DrawFields { organizer: string; title: string; entries: string[]; winner: string; drawn: boolean; epoch: string }

export default function ActiveDraws() {
  const account = useCurrentAccount()
  const client = useSuiClient()
  const { mutate: signAndExecute } = useSignAndExecuteTransaction()
  const [drawId, setDrawId] = useState('')
  const [draw, setDraw] = useState<(DrawFields & { id: string }) | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [txDigest, setTxDigest] = useState('')
  const [actionPending, setActionPending] = useState(false)

  const lookup = async () => {
    if (!drawId.trim()) return
    setLoading(true); setError(''); setDraw(null)
    try {
      const res = await client.getObject({ id: drawId.trim(), options: { showContent: true } })
      const content = res.data?.content as { dataType: string; fields: unknown } | undefined
      if (content?.dataType !== 'moveObject') throw new Error('Not a valid Draw object')
      setDraw({ ...(content.fields as DrawFields), id: drawId.trim() })
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Lookup failed') }
    finally { setLoading(false) }
  }

  const enter = () => {
    if (!draw) return
    setActionPending(true)
    const tx = new Transaction()
    tx.moveCall({ target: `${PACKAGE_ID}::draw::enter`, arguments: [tx.object(draw.id)] })
    signAndExecute({ transaction: tx }, {
      onSuccess: (r) => { setTxDigest(r.digest); setActionPending(false); lookup() },
      onError: (e) => { setError(e.message); setActionPending(false) },
    })
  }

  const pickWinner = () => {
    if (!draw) return
    setActionPending(true)
    const tx = new Transaction()
    tx.moveCall({ target: `${PACKAGE_ID}::draw::pick_winner`, arguments: [tx.object(draw.id)] })
    signAndExecute({ transaction: tx }, {
      onSuccess: (r) => { setTxDigest(r.digest); setActionPending(false); lookup() },
      onError: (e) => { setError(e.message); setActionPending(false) },
    })
  }

  const isOrganizer = draw?.organizer === account?.address
  const hasEntered = draw?.entries.includes(account?.address ?? '')

  return (
    <div>
      <div className="card">
        <div className="card-header"><h2>Look Up a Draw</h2><p className="card-desc">Enter a Draw object ID to view and participate.</p></div>
        <div style={{ display: 'flex', gap: '.75rem' }}>
          <input value={drawId} onChange={e => setDrawId(e.target.value)} placeholder="Draw object ID (0x...)" onKeyDown={e => e.key === 'Enter' && lookup()}
            style={{ flex: 1, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '10px', padding: '.75rem 1rem', color: 'var(--text)', fontSize: '.95rem', outline: 'none', fontFamily: 'inherit' }} />
          <button className="btn-primary" onClick={lookup} disabled={loading}>{loading ? '...' : 'Look Up'}</button>
        </div>
        {error && <p className="error" style={{ marginTop: '.75rem' }}>⚠ {error}</p>}
      </div>

      {draw && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>🎲 {draw.title}</h2>
              <p style={{ fontSize: '.82rem', color: 'var(--muted)', marginTop: '.25rem' }}>By {draw.organizer.slice(0,8)}...{draw.organizer.slice(-6)}</p>
            </div>
            <span style={{ padding: '.3rem .85rem', borderRadius: '999px', fontSize: '.75rem', fontWeight: 700, background: draw.drawn ? 'rgba(74,222,128,.1)' : 'rgba(244,63,94,.1)', color: draw.drawn ? '#4ade80' : 'var(--accent)', border: `1px solid ${draw.drawn ? 'rgba(74,222,128,.25)' : 'rgba(244,63,94,.25)'}` }}>
              {draw.drawn ? '✅ Completed' : '🔴 Active'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            <div><div style={{ fontSize: '.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.05em' }}>Participants</div><div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)' }}>{draw.entries.length}</div></div>
            {draw.drawn && <div><div style={{ fontSize: '.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.05em' }}>Winner</div><div style={{ fontSize: '.88rem', fontFamily: "'SF Mono','Fira Code',monospace", color: '#4ade80', marginTop: '.3rem' }}>{draw.winner.slice(0,10)}...{draw.winner.slice(-8)}</div></div>}
          </div>

          {!draw.drawn && (
            <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
              {!hasEntered && <button className="btn-primary" onClick={enter} disabled={actionPending}>{actionPending ? '...' : '🎟️ Enter Draw'}</button>}
              {hasEntered && <span style={{ fontSize: '.88rem', color: '#4ade80', padding: '.5rem 0' }}>✅ You're entered</span>}
              {isOrganizer && !draw.drawn && draw.entries.length > 0 && (
                <button onClick={pickWinner} disabled={actionPending} style={{ padding: '.8rem 1.6rem', background: 'rgba(244,63,94,.15)', color: 'var(--accent)', border: '1px solid rgba(244,63,94,.3)', borderRadius: '10px', cursor: 'pointer', fontSize: '1rem', fontWeight: 700, fontFamily: 'inherit' }}>
                  {actionPending ? '...' : '🏆 Pick Winner'}
                </button>
              )}
            </div>
          )}

          {txDigest && <div className="tx-success" style={{ marginTop: '1rem' }}><span>✅ Done</span><a href={txUrl(txDigest)} target="_blank" rel="noreferrer">View tx ↗</a></div>}
        </div>
      )}

      {!draw && !loading && (
        <div className="empty-state"><div className="empty-icon">🎲</div><h3>No draw loaded</h3><p>Enter a Draw object ID above, or create a new draw.</p></div>
      )}
    </div>
  )
}
