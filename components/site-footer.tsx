import Link from 'next/link'
import { Logo } from '@/components/logo'
import { FooterLinkGroup } from '@/components/footer-link-group'
import { business, whatsappHref, fullAddress } from '@/lib/business'
import { ContactAddressLink, ContactEmailLink, ContactPhoneLink } from '@/components/contact-links'
import { GoogleReviewsBadge } from '@/components/google-reviews-badge'

const linkGroups = [
  {
    title: 'Train',
    links: [
      { href: '/memberships', label: 'Memberships' },
      { href: '/free-trial', label: 'Free Trial' },
      { href: '#signup', label: 'Join TENROUNDS', signup: true },
      { href: '/members', label: 'Members' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { href: '/how-it-works', label: 'How It Works' },
      { href: '/about', label: 'About Us' },
      { href: '/meet-the-team', label: 'Meet the Trainers' },
      { href: '/corporate-wellness', label: 'Corporate Wellness' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Programs & Local Fitness',
    links: [
      { href: '/hiit-gym-garsfontein', label: 'HIIT Gym Garsfontein' },
      { href: '/30-minute-workout-pretoria-east', label: '30-Minute Workout' },
      { href: '/weight-loss-gym-pretoria-east', label: 'Weight Loss Gym' },
      { href: '/boxing-gym-pretoria-east', label: 'Boxing-Inspired Fitness' },
      { href: '/kickboxing-classes-pretoria-east', label: 'Kickboxing Classes' },
      { href: '/group-fitness-classes-pretoria-east', label: 'Group Fitness Classes' },
      { href: '/gym-near-faerie-glen', label: 'Gym Near Faerie Glen' },
      { href: '/gym-near-woodhill', label: 'Gym Near Woodhill' },
      { href: '/gym-near-moreleta-park', label: 'Gym Near Moreleta Park' },
      { href: '/gym-for-busy-professionals-pretoria-east', label: 'Gym For Busy Professionals' },
    ],
  },
  {
    title: 'Follow TENROUNDS',
    links: [
      { href: business.socials.instagram, label: 'Instagram', external: true },
      { href: business.socials.facebook, label: 'Facebook', external: true },
      { href: whatsappHref(), label: 'WhatsApp', external: true },
    ],
  },
]

export function SiteFooter({ showReviewsBadge = true }: { showReviewsBadge?: boolean }) {
  return (
    <footer className="border-t border-steel bg-charcoal">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_2fr] lg:gap-12 lg:px-8 lg:py-16">
        <div>
          <Logo className="h-10" />
          <p className="mt-3 font-display text-sm font-bold uppercase tracking-wide text-foreground">
            30 Minutes. 10 Rounds. All Heart.
          </p>
          <p className="mt-3 max-w-sm text-pretty text-sm leading-relaxed text-light-grey">
            Boutique fitness studio offering coach-supported HIIT workouts in Garsfontein, Pretoria East.
          </p>

          <address className="mt-6 space-y-3 text-sm not-italic text-light-grey">
            <h2 className="font-display text-xs font-bold uppercase tracking-widest text-foreground">
              Contact
            </h2>
            <ContactAddressLink className="block transition-colors hover:text-neon-blue">
              {fullAddress}
            </ContactAddressLink>
            <ContactPhoneLink className="block transition-colors hover:text-neon-blue">
              {business.phoneDisplay}
            </ContactPhoneLink>
            <ContactEmailLink className="block transition-colors hover:text-neon-blue">
              {business.email}
            </ContactEmailLink>
          </address>
          <div className="mt-5">
            <p className="font-display text-xs font-bold uppercase tracking-widest text-foreground">Opening Hours</p>
            <ul className="mt-2 space-y-1 text-xs text-light-grey">
              {business.hoursDisplay.map((hours) => (
                <li key={hours.days} className="flex flex-wrap gap-x-2">
                  <span className="font-semibold text-foreground">{hours.days}</span>
                  <span>{hours.time}</span>
                </li>
              ))}
            </ul>
          </div>
          {showReviewsBadge && <GoogleReviewsBadge variant="compact" className="mt-5" />}
        </div>

        <nav
          aria-label="Footer navigation"
          className="grid gap-x-8 md:grid-cols-2 lg:grid-cols-4"
        >
          {linkGroups.map((group) => (
            <FooterLinkGroup key={group.title} title={group.title} links={group.links} />
          ))}
        </nav>
      </div>

      <div className="border-t border-steel">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 text-sm text-light-grey sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>&copy; {new Date().getFullYear()} {business.name}. All rights reserved.</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="underline underline-offset-4 transition-colors hover:text-neon-blue">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="underline underline-offset-4 transition-colors hover:text-neon-blue">
              Terms and Conditions
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
