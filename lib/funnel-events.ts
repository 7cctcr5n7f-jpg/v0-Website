export const FUNNEL_EVENTS = [
  'trial_cta_click',
  'how_it_works_engagement',
  'membership_page_click',
  'whatsapp_click',
  'phone_click',
  'membership_cta_click',
  'trial_form_view',
  'free_trial_page_view',
  'free_trial_booking_started',
  'free_trial_date_selected',
  'free_trial_time_selected',
  'free_trial_details_started',
  'free_trial_details_completed',
  'free_trial_consent_completed',
  'free_trial_booking_submitted',
  'free_trial_booking_success',
  'free_trial_booking_error',
  'trial_form_start',
  'trial_details_complete',
  'trial_slot_selected',
  'trial_agreements_complete',
  'trial_submit',
  'trial_error',
  'trial_success',
  'google_review_click',
  'directions_click',
  'membership_form_view',
  'membership_form_start',
  'membership_details_complete',
  'membership_payment_complete',
  'membership_agreements_complete',
  'membership_validation_error',
  'membership_submit',
  'membership_error',
  'membership_success',
] as const

export type FunnelEvent = typeof FUNNEL_EVENTS[number]
export type AnalyticsConsentState = 'granted' | 'denied' | 'unset' | 'unavailable' | 'pending'

export function analyticsMode(consent: AnalyticsConsentState): 'full' | 'cookieless' | 'disabled' {
  if (consent === 'granted') return 'full'
  return consent === 'unset' ? 'cookieless' : 'disabled'
}

export function analyticsPath(pathname: string, allowedPaths: readonly string[]): string | null {
  // Only exact known routes are accepted; never send query strings, hashes or IDs.
  return allowedPaths.includes(pathname) ? pathname : null
}

export function resolveMeasurementId(override?: string): string {
  return override ?? 'G-3R4THL02Y6'
}

export function validMeasurementId(value: string | undefined): value is string {
  return typeof value === 'string' && /^G-[A-Z0-9]{4,20}$/.test(value)
}
