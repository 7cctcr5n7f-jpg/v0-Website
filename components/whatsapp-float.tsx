'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { whatsappHref } from '@/lib/business'

export function WhatsAppFloat() {
  const [show, setShow] = useState(false)
  const [memberStoriesVisible, setMemberStoriesVisible] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600 || pathname === '/free-trial')
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  useEffect(() => {
    const memberStories = document.getElementById('member-stories')
    if (!memberStories) return

    const observer = new IntersectionObserver(([entry]) => {
      setMemberStoriesVisible(entry?.isIntersecting ?? false)
    })
    observer.observe(memberStories)
    return () => observer.disconnect()
  }, [])

  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with TENROUNDS on WhatsApp"
      className={`whatsapp-float fixed bottom-5 right-5 z-50 flex size-12 items-center justify-center gap-2 rounded-full border border-neon-blue/60 bg-[#071126] p-3 font-semibold text-white shadow-[0_0_20px_-6px_rgba(0,150,255,0.75)] transition-all duration-300 hover:scale-105 hover:bg-cobalt xl:h-auto xl:w-auto xl:justify-start xl:px-4 xl:py-3 ${
        show && !memberStoriesVisible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <MessageCircle className="size-6" />
      <span className="hidden text-sm xl:inline">WhatsApp Us</span>
    </a>
  )
}
