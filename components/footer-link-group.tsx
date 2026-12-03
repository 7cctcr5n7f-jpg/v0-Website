'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { SignupFormButton } from '@/components/forms/signup-form-button'

type FooterLink = {
  href: string
  label: string
  signup?: boolean
  external?: boolean
}

export function FooterLinkGroup({
  title,
  links,
}: {
  title: string
  links: FooterLink[]
}) {
  const [open, setOpen] = useState(false)
  const [desktop, setDesktop] = useState(false)
  const listId = `footer-links-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const updateDesktop = () => setDesktop(media.matches)
    updateDesktop()
    media.addEventListener('change', updateDesktop)
    return () => media.removeEventListener('change', updateDesktop)
  }, [])

  return (
    <section className="border-b border-steel lg:border-0">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={desktop || open}
          aria-controls={listId}
          className="flex w-full items-center justify-between py-4 text-left font-display text-sm font-bold uppercase tracking-widest text-foreground lg:pointer-events-none lg:py-0"
          tabIndex={desktop ? -1 : 0}
        >
          {title}
          <ChevronDown
            className={`size-4 transition-transform lg:hidden ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <ul
        id={listId}
        className={`space-y-3 pb-5 text-sm text-light-grey lg:block lg:space-y-3 lg:pb-0 lg:pt-4 ${
          open ? 'block' : 'hidden'
        }`}
      >
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            {link.signup ? (
              <SignupFormButton className="transition-colors hover:text-neon-blue">
                {link.label}
              </SignupFormButton>
            ) : link.external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-neon-blue"
              >
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="transition-colors hover:text-neon-blue">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
