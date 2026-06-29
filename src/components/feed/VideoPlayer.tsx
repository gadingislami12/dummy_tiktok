'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Play, Volume2, VolumeX, Heart } from 'lucide-react'

interface VideoPlayerProps {
  src: string
  caption: string
  onDoubleLike?: () => void
}

interface FloatingHeart {
  id: number
  x: number
  y: number
}

// Keep mute state persistent across videos in the feed session
let isGlobalMuted = true

export default function VideoPlayer({ src, caption, onDoubleLike }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(isGlobalMuted)
  const [hearts, setHearts] = useState<FloatingHeart[]>([])
  const [showPlayIcon, setShowPlayIcon] = useState(false)

  const isVideo = src.match(/\.(mp4|webm|ogg|mov|avi)$/i) || src.includes('video')

  // Intersection Observer to handle autoplay
  useEffect(() => {
    if (!isVideo || !videoRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            videoRef.current
              ?.play()
              .then(() => {
                setIsPlaying(true)
              })
              .catch((err) => {
                console.log('Autoplay blocked by browser policy:', err)
                setIsPlaying(false)
              })
          } else {
            videoRef.current?.pause()
            setIsPlaying(false)
          }
        })
      },
      { threshold: 0.6 } // Autoplay when 60% of the video is visible
    )

    observer.observe(videoRef.current)

    return () => {
      observer.disconnect()
    }
  }, [src, isVideo])

  // Sync mute state across components
  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation()
    const newMute = !isMuted
    isGlobalMuted = newMute
    setIsMuted(newMute)
    if (videoRef.current) {
      videoRef.current.muted = newMute
    }
  }

  const togglePlay = () => {
    if (!isVideo || !videoRef.current) return

    if (isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
      setShowPlayIcon(true)
      setTimeout(() => setShowPlayIcon(false), 800)
    } else {
      videoRef.current
        .play()
        .then(() => {
          setIsPlaying(true)
          setShowPlayIcon(true)
          setTimeout(() => setShowPlayIcon(false), 800)
        })
        .catch(() => {})
    }
  }

  const lastTapRef = useRef<number>(0)
  const handleTouchOrClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now()
    const DOUBLE_PRESS_DELAY = 300
    if (now - lastTapRef.current < DOUBLE_PRESS_DELAY) {
      // Double click detected
      handleDoubleLike(e)
    } else {
      // Single click action (toggle play/pause)
      togglePlay()
    }
    lastTapRef.current = now
  }

  const handleDoubleLike = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const newHeart: FloatingHeart = {
      id: Date.now(),
      x,
      y,
    }

    setHearts((prev) => [...prev, newHeart])
    if (onDoubleLike) {
      onDoubleLike()
    }

    // Clean up heart after animation ends
    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== newHeart.id))
    }, 800)
  }

  return (
    <div
      ref={containerRef}
      onClick={handleTouchOrClick}
      className="relative w-full h-full bg-black flex items-center justify-center cursor-pointer select-none overflow-hidden"
    >
      {isVideo ? (
        <video
          ref={videoRef}
          src={src}
          className="w-full h-full object-cover"
          loop
          muted={isMuted}
          playsInline
        />
      ) : (
        <Image
          src={src}
          alt={caption}
          fill
          priority
          sizes="(max-width: 450px) 100vw, 450px"
          className="object-cover"
        />
      )}

      {/* Play/Pause Overlay indicator */}
      {showPlayIcon && isVideo && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/10 pointer-events-none animate-ping duration-300">
          <div className="p-4 rounded-full bg-black/50 backdrop-blur-md">
            <Play className="w-12 h-12 text-white fill-white" />
          </div>
        </div>
      )}

      {/* Floating Hearts Overlay (Double Click Like Animation) */}
      {hearts.map((heart) => (
        <div
          key={heart.id}
          style={{ left: heart.x - 40, top: heart.y - 40 }}
          className="absolute pointer-events-none text-[#FE2C55] animate-heart-float z-20"
        >
          <Heart className="w-20 h-20 fill-current drop-shadow-[0_0_15px_rgba(254,44,85,0.8)]" />
        </div>
      ))}

      {/* Media control overlays */}
      {isVideo && (
        <button
          onClick={toggleMute}
          className="absolute bottom-4 right-4 p-3 rounded-full bg-black/60 border border-white/10 text-white hover:bg-black/80 hover:scale-105 transition-all duration-200 backdrop-blur-md z-30"
          aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-zinc-400" />
          ) : (
            <Volume2 className="w-5 h-5 text-[#25F4EE] animate-pulse" />
          )}
        </button>
      )}

      {/* Image tag overlay to distinguish if not video */}
      {!isVideo && (
        <div className="absolute top-4 right-4 px-2 py-1 text-[10px] uppercase font-bold tracking-wider rounded bg-black/60 border border-white/10 text-zinc-300 backdrop-blur-md z-20">
          Photo
        </div>
      )}
    </div>
  )
}
