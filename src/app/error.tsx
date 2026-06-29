'use client'

import { useEffect } from 'react'
import { AlertCircle, RotateCcw, Home } from 'lucide-react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log error to system telemetry
    console.error('Unhandled Route Error:', error)
  }, [error])

  return (
    <div className="w-full min-h-screen bg-[#010101] flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-zinc-900 border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        {/* Glow effect background */}
        <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#FE2C55]/10 blur-2xl pointer-events-none" />

        {/* Warning Icon */}
        <div className="p-3 bg-[#FE2C55]/10 border border-[#FE2C55]/20 text-[#FE2C55] rounded-full w-fit mx-auto mb-4 animate-bounce">
          <AlertCircle className="w-12 h-12" />
        </div>

        <h2 className="text-white text-xl font-black">Something Went Wrong</h2>
        <p className="text-zinc-400 text-xs mt-3 leading-relaxed">
          An unexpected error occurred during execution. This could be due to a lost Supabase connection, missing env parameters, or API timeout.
        </p>

        {error.message && (
          <div className="mt-4 bg-zinc-950/60 p-3 rounded-xl border border-white/5 text-left text-zinc-500 font-mono text-[10px] break-all max-h-24 overflow-y-auto">
            <span className="text-zinc-400 font-bold">Error:</span> {error.message}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button
            onClick={() => reset()}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-[#FE2C55] hover:bg-[#e12246] active:scale-95 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-[#FE2C55]/10"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          
          <Link
            href="/"
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl transition-all border border-white/5"
          >
            <Home className="w-4 h-4 text-zinc-400" />
            <span>Back to Feed</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
