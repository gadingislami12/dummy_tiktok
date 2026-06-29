import { Loader2 } from 'lucide-react'

export default function Loading() {
  return (
    <div className="w-full min-h-screen bg-[#010101] flex flex-col items-center justify-center p-6 text-zinc-500">
      <div className="flex flex-col items-center gap-4">
        {/* Pulsing Loading Spinner */}
        <div className="relative p-4 rounded-full bg-zinc-950 border border-white/10 shadow-[0_0_20px_rgba(254,44,85,0.15)] animate-pulse">
          <Loader2 className="w-8 h-8 text-[#FE2C55] animate-spin" />
        </div>

        {/* Pulse Skeleton Layout blocks */}
        <div className="flex flex-col items-center mt-2">
          <div className="h-4 w-28 bg-zinc-900 rounded animate-pulse" />
          <div className="h-3 w-40 bg-zinc-900/60 rounded mt-2 animate-pulse" />
        </div>

        {/* Pulsing Grid Skeletons */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 w-full max-w-4xl opacity-40">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col bg-zinc-900 border border-white/5 p-4 rounded-2xl h-48 animate-pulse">
              <div className="bg-zinc-950 rounded-xl aspect-square w-full flex-1" />
              <div className="h-3 w-3/4 bg-zinc-950 rounded mt-3" />
              <div className="h-3 w-1/2 bg-zinc-950 rounded mt-2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
