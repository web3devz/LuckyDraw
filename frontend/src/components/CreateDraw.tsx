import { useState } from 'react'
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { PACKAGE_ID, txUrl } from '../config/network'
const enc = (s: string) => Array.from(new TextEncoder().encode(s))
interface Props { onSuccess?: () => void; onCreated?: (drawId: string) => void }
export default function CreateDraw({ onSuccess, onCreated }: Props) {
  const account = useCurrentAccount()
  const client = useSuiClient()
  const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction()
  const [title, setTitle] = useState('')
  const [txDigest, setTxDigest] = useState('')
  const [createdDrawId, setCreatedDrawId] = useState('')
  const [shareStatus, setShareStatus] = useState('')
  const [error, setError] = useState('')

  const resolveCreatedDrawId = async (digest: string) => {
    try {
      const txBlock = await client.getTransactionBlock({
        digest,
        options: { showObjectChanges: true },
      })
      const created = txBlock.objectChanges?.find(
        (change) =>
          change.type === 'created' &&
          'objectType' in change &&
          typeof change.objectType === 'string' &&
          change.objectType.includes('::draw::Draw'),
      )
      if (created && 'objectId' in created && typeof created.objectId === 'string') {
        setCreatedDrawId(created.objectId)
        onCreated?.(created.objectId)
      } else {
        setCreatedDrawId('')
      }
    } catch {
      setCreatedDrawId('')
    }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!account || !title) return
    setError(''); setTxDigest(''); setCreatedDrawId(''); setShareStatus('')
    const tx = new Transaction()
    tx.moveCall({ target: `${PACKAGE_ID}::draw::create_draw`, arguments: [tx.pure.vector('u8', enc(title))] })
    signAndExecute({ transaction: tx }, {
      onSuccess: async (r) => {
        setTxDigest(r.digest)
        setTitle('')
        await resolveCreatedDrawId(r.digest)
        onSuccess?.()
      },
      onError: (e) => setError(e.message),
    })
  }

  const shareDraw = async () => {
    if (!createdDrawId) return
    const url = `${window.location.origin}${window.location.pathname}?drawId=${createdDrawId}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'LuckyDraw - Draw Link',
          text: 'Join this LuckyDraw:',
          url,
        })
        setShareStatus('Shared successfully.')
        return
      }
      await navigator.clipboard.writeText(url)
      setShareStatus('Share link copied to clipboard.')
    } catch {
      setShareStatus('Unable to share right now. Please try again.')
    }
  }
  return (
    <div className="card">
      <div className="card-header"><h2>Create Draw</h2><p className="card-desc">Start a new transparent lucky draw. Anyone can enter.</p></div>
      <form onSubmit={submit} className="form">
        <label>Draw Title *<input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. OneChain Community Giveaway" required /></label>
        <p className="card-desc">Tip: use a clear title like "March Developer Giveaway" so participants can verify they entered the correct draw object.</p>
        {error && <p className="error">⚠ {error}</p>}
        <button type="submit" className="btn-primary" disabled={isPending}>{isPending ? 'Creating...' : '🎲 Create Draw'}</button>
      </form>
      {txDigest && (
        <div className="tx-success">
          <span>✅ Draw created</span>
          <a href={txUrl(txDigest)} target="_blank" rel="noreferrer">View tx ↗</a>
        </div>
      )}
      {createdDrawId && (
        <div className="created-id-box">
          <p className="created-id-label">New Draw object ID</p>
          <code className="created-id-value">{createdDrawId}</code>
          <div className="created-id-actions">
            <button
              type="button"
              className="btn-ghost-accent"
              onClick={shareDraw}
            >
              Share Draw Link
            </button>
          </div>
          {shareStatus && <p className="card-desc">{shareStatus}</p>}
        </div>
      )}
    </div>
  )
}
