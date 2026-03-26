import { useState } from 'react'
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { PACKAGE_ID, txUrl } from '../config/network'
const enc = (s: string) => Array.from(new TextEncoder().encode(s))
interface Props { onSuccess?: () => void }
export default function CreateDraw({ onSuccess }: Props) {
  const account = useCurrentAccount()
  const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction()
  const [title, setTitle] = useState('')
  const [txDigest, setTxDigest] = useState('')
  const [error, setError] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!account || !title) return
    setError(''); setTxDigest('')
    const tx = new Transaction()
    tx.moveCall({ target: `${PACKAGE_ID}::draw::create_draw`, arguments: [tx.pure.vector('u8', enc(title))] })
    signAndExecute({ transaction: tx }, {
      onSuccess: (r) => { setTxDigest(r.digest); setTitle(''); onSuccess?.() },
      onError: (e) => setError(e.message),
    })
  }
  return (
    <div className="card">
      <div className="card-header"><h2>Create Draw</h2><p className="card-desc">Start a new transparent lucky draw. Anyone can enter.</p></div>
      <form onSubmit={submit} className="form">
        <label>Draw Title *<input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. OneChain Community Giveaway" required /></label>
        {error && <p className="error">⚠ {error}</p>}
        <button type="submit" className="btn-primary" disabled={isPending}>{isPending ? 'Creating...' : '🎲 Create Draw'}</button>
      </form>
      {txDigest && <div className="tx-success"><span>✅ Draw created</span><a href={txUrl(txDigest)} target="_blank" rel="noreferrer">View tx ↗</a></div>}
    </div>
  )
}
