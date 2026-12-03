import type { ReactNode } from 'react'
import { business, fullAddress } from '@/lib/business'

type LinkProps = {
  children?: ReactNode
  className?: string
}

export function ContactAddressLink({
  children = fullAddress,
  className,
}: LinkProps) {
  return (
    <a
      href={business.directionsLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Directions to TENROUNDS at ${fullAddress}`}
      data-analytics-event="directions_click"
      className={className}
    >
      {children}
    </a>
  )
}

export function DirectionsLink({ children = 'Get directions', className }: LinkProps) {
  return (
    <a
      href={business.directionsLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${typeof children === 'string' ? children : 'Get directions'} to TENROUNDS`}
      data-analytics-event="directions_click"
      className={className}
    >
      {children}
    </a>
  )
}

export function ContactPhoneLink({
  children = business.phoneDisplay,
  className,
}: LinkProps) {
  return (
    <a href={`tel:${business.phoneE164}`} className={className}>
      {children}
    </a>
  )
}

export function ContactEmailLink({
  children = business.email,
  className,
}: LinkProps) {
  return (
    <a href={`mailto:${business.email}`} className={className}>
      {children}
    </a>
  )
}

export function LinkedStudioText({ text }: { text: string }) {
  const address = `${business.address.street}, ${business.address.suburb}, ${business.address.city} East`
  const parts = text.split(address)
  if (parts.length === 1) return text

  return (
    <>
      {parts.flatMap((part, index) =>
        index < parts.length - 1
          ? [
              part,
              <ContactAddressLink
                key={`studio-address-${index}`}
                className="text-neon-blue underline underline-offset-4 hover:text-foreground"
              >
                {address}
              </ContactAddressLink>,
            ]
          : [part],
      )}
    </>
  )
}
