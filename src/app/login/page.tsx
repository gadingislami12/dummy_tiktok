'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Compass, Lock, Mail, Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const authSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type AuthFormValues = z.infer<typeof authSchema>

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isSignUp, setIsSignUp] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const supabase = createClient()
  const redirectedFrom = searchParams.get('redirectedFrom') || '/admin'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (values: AuthFormValues) => {
    setIsLoading(true)
    const { email, password } = values

    try {
      if (isSignUp) {
        // Handle User Sign Up
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
        
        // Supabase sometimes requires email verification, check if session is active
        if (data.session) {
          toast.success('Registration successful! Logging in...')
          router.push(redirectedFrom)
          router.refresh()
        } else {
          toast.success('Registration successful! Please check your email for verification link.')
          setIsSignUp(false)
        }
      } else {
        // Handle User Sign In
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error

        toast.success('Login successful! Welcome back.')
        router.push(redirectedFrom)
        router.refresh()
      }
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || 'Authentication failed. Please verify credentials.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-[#010101] flex items-center justify-center p-4">
      {/* Back button */}
      <Link
        href="/"
        className="absolute top-6 left-6 inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Feed</span>
      </Link>

      <div className="w-full max-w-[420px] bg-zinc-900 border border-white/5 rounded-3xl p-6 md:p-8 relative shadow-2xl overflow-hidden">
        {/* Glow effect decorative elements */}
        <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#FE2C55]/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full bg-[#25F4EE]/10 blur-2xl pointer-events-none" />

        {/* Logo and Titles */}
        <div className="flex flex-col items-center gap-3 text-center mb-8">
          <div className="p-3 bg-zinc-950 border border-white/10 rounded-2xl">
            <Compass className="w-8 h-8 text-[#FE2C55]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-wider">
              {isSignUp ? 'REGISTER ADMIN' : 'ADMIN SIGN IN'}
            </h1>
            <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
              {isSignUp
                ? 'Create a new administrator account'
                : 'Authentication required to access admin dashboards'}
            </p>
          </div>
        </div>

        {/* Form panel */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-zinc-300 text-xs font-bold uppercase tracking-wider">
              Email Address
            </Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                placeholder="admin@minitiktok.shop"
                {...register('email')}
                className="w-full bg-zinc-950 border-white/5 text-white pl-10 focus:border-[#25F4EE] transition-all text-sm rounded-xl py-2"
              />
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            </div>
            {errors.email && (
              <p className="text-[#FE2C55] text-xs font-semibold">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-zinc-300 text-xs font-bold uppercase tracking-wider">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className="w-full bg-zinc-950 border-white/5 text-white pl-10 focus:border-[#25F4EE] transition-all text-sm rounded-xl py-2"
              />
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            </div>
            {errors.password && (
              <p className="text-[#FE2C55] text-xs font-semibold">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#FE2C55] hover:bg-[#e12246] active:scale-95 text-white font-bold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Please wait...</span>
              </>
            ) : (
              <span>{isSignUp ? 'Create Admin Account' : 'Sign In'}</span>
            )}
          </button>
        </form>

        {/* Toggle Sign Up / Sign In */}
        <div className="mt-6 text-center text-xs text-zinc-400">
          {isSignUp ? (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(false)}
                className="text-[#25F4EE] font-bold hover:underline"
              >
                Sign In
              </button>
            </p>
          ) : (
            <p>
              Don't have an admin account?{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(true)}
                className="text-[#25F4EE] font-bold hover:underline"
              >
                Register Here
              </button>
            </p>
          )}
        </div>

        {/* Testing instructions banner */}
        <div className="mt-8 border-t border-white/5 pt-4 text-[10px] text-zinc-500 leading-normal font-mono">
          <p className="font-bold text-zinc-400">Junior Full Stack Assessment Tip:</p>
          <p className="mt-1">
            If testing locally for the first time, toggle "Register Here" above to create an account, or log in using your pre-configured Supabase Auth credential.
          </p>
        </div>

      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#010101] flex items-center justify-center text-zinc-500 font-mono text-xs">Loading Auth Form...</div>}>
      <LoginContent />
    </Suspense>
  )
}
