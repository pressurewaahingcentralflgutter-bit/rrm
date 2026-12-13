'use client'

import { useSearchParams } from 'next/navigation'

/**
 * Reference number from ?id= — read client-side so /book/success stays a
 * static page in the export build (no server searchParams).
 */
export function SuccessReference() {
  const id = useSearchParams().get('id')

  if (!id) return null

  return (
    <div className="bg-muted rounded-xl p-4 text-left">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
        Reference Number
      </p>
      <p className="font-mono text-lg font-bold text-foreground">{id}</p>
      <p className="text-xs text-muted-foreground mt-1">
        Keep this for your records.
      </p>
    </div>
  )
}
