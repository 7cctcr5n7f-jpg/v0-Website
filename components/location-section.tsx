import { MapPin, Clock, Phone, Navigation, Mail } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { business, fullAddress } from '@/lib/business'
import { cn } from '@/lib/utils'
import { MapEmbed } from '@/components/map-embed'
import { ContactAddressLink, ContactEmailLink, ContactPhoneLink } from '@/components/contact-links'

export function LocationSection({
  dark = false,
  compact = false,
  showMap = true,
}: {
  dark?: boolean
  compact?: boolean
  showMap?: boolean
}) {
  return (
    <section
      className={
        compact
          ? 'bg-charcoal py-10 sm:py-12'
          : dark
            ? 'bg-charcoal pb-[4.5rem] pt-[2.75rem] lg:pb-28 lg:pt-16'
            : 'bg-background py-20 lg:py-28'
      }
    >
      <div className={cn('mx-auto px-5 lg:px-8', compact ? 'max-w-3xl' : 'max-w-7xl')}>
        <SectionHeading
          eyebrow="Find Us"
          title="In The Heart Of Pretoria East"
          description="Conveniently located near Faerie Glen, Woodhill, Olympus and Moreleta Park."
        />

        <div className={cn(
          compact
            ? 'mt-5'
            : cn(
                'mt-10',
                showMap
                  ? 'grid gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-stretch'
                  : 'sm:mt-12',
              ),
        )}>
          {/* details */}
          <div className={cn('flex flex-col gap-3 sm:gap-4', compact && 'sm:grid sm:grid-cols-2')}>
            <DetailCard icon={MapPin} title="Address" compact={compact}>
              <ContactAddressLink className="transition-colors hover:text-neon-blue">
                {fullAddress}
              </ContactAddressLink>
            </DetailCard>
            <DetailCard icon={Clock} title="Opening Hours" compact={compact}>
              <span className="space-y-1">
                {business.hoursDisplay.map((h) => (
                  <span key={h.days} className="block">
                    <span className="text-foreground">{h.days}:</span> {h.time}
                  </span>
                ))}
              </span>
            </DetailCard>
            <DetailCard icon={Phone} title="Call Us" compact={compact}>
              <ContactPhoneLink className="hover:text-neon-blue">
                {business.phoneDisplay}
              </ContactPhoneLink>
            </DetailCard>
            {!compact && (
              <DetailCard icon={Mail} title="Email">
                <ContactEmailLink className="hover:text-neon-blue">
                  {business.email}
                </ContactEmailLink>
              </DetailCard>
            )}
            <a
              href={business.directionsLink}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-event="directions_click"
              className={cn(
                'mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-cobalt px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-accent-foreground transition-all hover:bg-neon-blue hover:blue-glow lg:mt-2',
                compact && 'sm:col-span-2',
              )}
            >
              <Navigation className="size-4" /> Get Directions
            </a>
          </div>

          {showMap && (
            <div className="overflow-hidden rounded-2xl border border-steel">
              <MapEmbed
                src={business.mapsEmbed}
                title={`Map showing ${business.name} in Garsfontein, Pretoria East`}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function DetailCard({
  icon: Icon,
  title,
  children,
  className,
  compact = false,
}: {
  icon: typeof MapPin
  title: string
  children: React.ReactNode
  className?: string
  compact?: boolean
}) {
  return (
    <div className={cn('flex gap-4 rounded-xl border border-steel bg-card p-4 sm:p-5', compact && 'gap-3 p-3 sm:p-3', className)}>
      <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-lg bg-cobalt/15 text-neon-blue', compact && 'size-9')}>
        <Icon className={cn('size-5', compact && 'size-4')} />
      </span>
      <div>
        <p className={cn('font-display text-sm font-bold uppercase tracking-widest text-foreground', compact && 'text-xs')}>
          {title}
        </p>
        <div className="mt-1 text-sm leading-relaxed text-light-grey">{children}</div>
      </div>
    </div>
  )
}
