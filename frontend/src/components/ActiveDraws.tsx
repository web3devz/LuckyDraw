import { useEffect, useState } from 'react'
import { useCurrentAccount, useSuiClient, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { PACKAGE_ID, txUrl } from '../config/network'

interface DrawFields { organizer: string; title: string; entries: string[]; winner: string; drawn: boolean; epoch: string }
const ZERO_ADDRESS_RE = /^0x0+$/i

interface Props {
  initialDrawId?: string
}

export default function ActiveDraws({ initialDrawId }: Props) {
  const account = useCurrentAccount()
  const client = useSuiClient()
  const { mutate: signAndExecute } = useSignAndExecuteTransaction()
  const [drawId, setDrawId] = useState('')
  const [draw, setDraw] = useState<(DrawFields & { id: string }) | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [txDigest, setTxDigest] = useState('')
  const [actionPending, setActionPending] = useState(false)
  const [createdOnChainIds, setCreatedOnChainIds] = useState<string[]>([])
  const [fetchingCreatedIds, setFetchingCreatedIds] = useState(false)

  const fetchCreatedDrawIds = async () => {
    if (!account?.address) return
    setFetchingCreatedIds(true)
    try {
      const txs = await client.queryTransactionBlocks({
        filter: { FromAddress: account.address },
        options: { showObjectChanges: true },
        limit: 40,
        order: 'descending',
      })

      const ids = new Set<string>()
      for (const tx of txs.data) {
        for (const change of tx.objectChanges ?? []) {
          if (change.type !== 'created') continue
          if (!('objectType' in change) || typeof change.objectType !== 'string') continue
          if (!change.objectType.includes('::draw::Draw')) continue
          if ('objectId' in change && typeof change.objectId === 'string') {
            ids.add(change.objectId)
          }
        }
      }

      const list = Array.from(ids)
      setCreatedOnChainIds(list)
    } catch {
      setCreatedOnChainIds([])
    } finally {
      setFetchingCreatedIds(false)
    }
  }

  const lookup = async () => {
    if (!drawId.trim()) return
    setLoading(true); setError(''); setDraw(null)
    try {
      const normalizedId = drawId.trim()
      const res = await client.getObject({ id: normalizedId, options: { showContent: true } })
      const content = res.data?.content as { dataType: string; fields: unknown } | undefined
      if (content?.dataType !== 'moveObject') throw new Error('Not a valid Draw object')
      setDraw({ ...(content.fields as DrawFields), id: normalizedId })
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Lookup failed') }
    finally { setLoading(false) }
  }

  const lookupById = async (id: string) => {
    setDrawId(id)
    setLoading(true)
    setError('')
    setDraw(null)
    try {
      const normalizedId = id.trim()
      const res = await client.getObject({ id: normalizedId, options: { showContent: true } })
      const content = res.data?.content as { dataType: string; fields: unknown } | undefined
      if (content?.dataType !== 'moveObject') throw new Error('Not a valid Draw object')
      setDraw({ ...(content.fields as DrawFields), id: normalizedId })
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Lookup failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCreatedDrawIds()
  }, [account?.address])

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('drawId')
    if (fromUrl) {
      void lookupById(fromUrl)
      return
    }
    if (initialDrawId?.trim()) {
      void lookupById(initialDrawId)
    }
  }, [initialDrawId])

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
  const hasWinner = Boolean(draw?.winner && !ZERO_ADDRESS_RE.test(draw.winner))
  const winnerLabel = hasWinner && draw
    ? `${draw.winner.slice(0, 10)}...${draw.winner.slice(-8)}`
    : 'Not selected'

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2>Look Up a Draw</h2>
          <p className="card-desc">Paste a Draw object ID to inspect status, join, or pick winner.</p>
        </div>
        <div className="id-help">
          <p>How to get Draw object ID:</p>
          <ul>
            <li>Create a draw from the Create Draw tab and use Share Draw Link.</li>
            <li>Or pick your draw directly from the on-chain dropdown below.</li>
          </ul>
        </div>
        <div className="recent-draws-row">
          <label htmlFor="chain-draws" className="recent-draws-label">Your Created Draws (on-chain)</label>
          <select
            id="chain-draws"
            className="lookup-select"
            value=""
            onChange={(e) => {
              const selected = e.target.value
              if (!selected) return
              setDrawId(selected)
              void lookupById(selected)
            }}
            disabled={fetchingCreatedIds || createdOnChainIds.length === 0}
          >
            <option value="">
              {fetchingCreatedIds
                ? 'Loading on-chain draws...'
                : createdOnChainIds.length > 0
                  ? 'Select from on-chain draws...'
                  : 'No on-chain draws found for this wallet'}
            </option>
            {createdOnChainIds.map((id) => (
              <option key={id} value={id}>{id}</option>
            ))}
          </select>
        </div>
        <div className="lookup-row">
          <input
            value={drawId}
            onChange={(e) => setDrawId(e.target.value)}
            placeholder="Draw object ID (0x...)"
            onKeyDown={(e) => e.key === 'Enter' && lookup()}
            className="lookup-input"
          />
          <button className="btn-primary" onClick={lookup} disabled={loading}>{loading ? '...' : 'Look Up'}</button>
        </div>
        {error && <p className="error lookup-error">⚠ {error}</p>}
      </div>

      {draw && (
        <div className="card draw-card">
          <div className="draw-header">
            <div>
              <h2 className="draw-title">🎲 {draw.title}</h2>
              <p className="draw-organizer">Organizer: {draw.organizer.slice(0, 8)}...{draw.organizer.slice(-6)}</p>
            </div>
            <span className={draw.drawn ? 'draw-status draw-completed' : 'draw-status draw-active'}>
              {draw.drawn ? '✅ Completed' : '🔴 Active'}
            </span>
          </div>

          <div className="draw-metrics">
            <div className="draw-metric">
              <div className="draw-metric-label">Participants</div>
              <div className="draw-metric-value">{draw.entries.length}</div>
            </div>
            <div className="draw-metric">
              <div className="draw-metric-label">Winner</div>
              <div className="draw-metric-value draw-metric-address">{winnerLabel}</div>
            </div>
            <div className="draw-metric">
              <div className="draw-metric-label">Epoch</div>
              <div className="draw-metric-value draw-metric-address">{draw.epoch || 'Pending'}</div>
            </div>
          </div>

          <div className="participant-list-wrap">
            <div className="draw-metric-label">Participants Preview</div>
            {draw.entries.length === 0 ? (
              <p className="participant-empty">No participants yet.</p>
            ) : (
              <div className="participant-list">
                {draw.entries.slice(0, 8).map((entry) => (
                  <span key={entry} className="participant-chip">
                    {entry.slice(0, 8)}...{entry.slice(-6)}
                  </span>
                ))}
                {draw.entries.length > 8 && <span className="participant-chip">+{draw.entries.length - 8} more</span>}
              </div>
            )}
          </div>

          {!draw.drawn && (
            <div className="draw-actions">
              {!hasEntered && <button className="btn-primary" onClick={enter} disabled={actionPending}>{actionPending ? '...' : '🎟️ Enter Draw'}</button>}
              {hasEntered && <span className="entered-label">✅ You are already entered</span>}
              {isOrganizer && !draw.drawn && draw.entries.length > 0 && (
                <button onClick={pickWinner} disabled={actionPending} className="btn-ghost-accent">
                  {actionPending ? '...' : '🏆 Pick Winner'}
                </button>
              )}
            </div>
          )}

          {txDigest && <div className="tx-success draw-tx"><span>✅ On-chain action successful</span><a href={txUrl(txDigest)} target="_blank" rel="noreferrer">View tx ↗</a></div>}
        </div>
      )}

      {!draw && !loading && (
        <div className="empty-state"><div className="empty-icon">🎲</div><h3>No draw loaded</h3><p>Enter a Draw object ID above, or create a new draw.</p></div>
      )}
    </div>
  )
}
