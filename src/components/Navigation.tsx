'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCart } from '@/hooks/use-cart'
import { Home, ShoppingBag, ShoppingCart, User, LayoutDashboard, Compass } from 'lucide-react'

export default function Navigation() {
  const pathname = usePathname()
  const { cartCount } = useCart()

  const navItems = [
    { name: 'Feed', href: '/', icon: Home },
    { name: 'Shop', href: '/products', icon: ShoppingBag },
    { name: 'Cart', href: '/cart', icon: ShoppingCart, count: cartCount },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Admin', href: '/admin', icon: LayoutDashboard },
  ]

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/'
    }
    return pathname.startsWith(href)
  }

  return (
    <>
      {/* Desktop Sidebar (visible on md and up) */}
      <aside className="fixed bottom-0 left-0 top-0 hidden w-64 border-r border-white/10 bg-black/80 px-4 py-6 backdrop-blur-md md:flex md:flex-col justify-between z-50">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 px-3 py-1 font-bold text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#FE2C55] via-white to-[#25F4EE] hover:opacity-90 transition-all duration-300">
            <Compass className="w-8 h-8 text-[#FE2C55] animate-spin-slow" />
            <span>MINI SHOP</span>
          </Link>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                    active
                      ? 'bg-gradient-to-r from-[#FE2C55]/20 to-[#25F4EE]/10 text-white border-l-4 border-[#FE2C55] shadow-[0_0_15px_rgba(254,44,85,0.15)]'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? 'text-[#FE2C55]' : 'text-zinc-400'}`} />
                  <span>{item.name}</span>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center px-2 py-0.5 text-xs font-bold text-white bg-[#FE2C55] rounded-full ring-2 ring-black">
                      {item.count}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-white/10 text-xs text-zinc-500 font-mono text-center">
          © {new Date().getFullYear()} Mini TikTok Shop
        </div>
      </aside>

      {/* Mobile Bottom Navbar (visible on mobile and tablet) */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 border-t border-white/10 bg-black/90 px-4 backdrop-blur-md flex items-center justify-around md:hidden z-50">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ${
                active ? 'text-[#FE2C55]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-[10px] mt-0.5 font-medium">{item.name}</span>
              {item.count !== undefined && item.count > 0 && (
                <span className="absolute top-1.5 right-1.5 flex items-center justify-center w-4 h-4 text-[9px] font-bold text-white bg-[#FE2C55] rounded-full ring-1 ring-black">
                  {item.count}
                </span>
              )}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
