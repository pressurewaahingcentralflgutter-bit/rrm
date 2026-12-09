// WhatsApp booking — the booking/quote forms send the customer's details
// to Roberto on WhatsApp instead of writing to Supabase. The Supabase
// booking path (bookingActions.ts / bookingStore.ts) is kept for the admin
// panel, which still reads OLD Supabase bookings; NEW WhatsApp bookings do
// NOT appear in the admin panel.

import { BOOKING_SERVICES, PROPERTY_TYPE_OPTIONS, formatTime24to12 } from '@/data/bookingServices'
import type { BookingFormData, QuoteFormData } from '@/lib/bookingSchema'

// Confirmed WhatsApp number — same as the floating WhatsAppButton and the
// "send photos via WhatsApp" link in StepContact. Do not change.
export const WHATSAPP_NUMBER = '447845463877'

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

// Opens WhatsApp in a new tab. Returns false when the browser blocked the
// popup (window.open returns null) — the caller must then show the link.
export function openWhatsApp(url: string): boolean {
  const win = window.open(url, '_blank', 'noopener,noreferrer')
  return win !== null
}

// Single-page quote form (/book and the contact page). Service label is
// looked up by the form from its own SERVICE_OPTIONS.
export function buildQuoteMessage(data: QuoteFormData, serviceLabel: string | null): string {
  const lines = ['New quote request — R.R.M External Cleaning']
  if (serviceLabel) lines.push(`Service: ${serviceLabel}`)
  lines.push(`Name: ${data.name}`)
  lines.push(`Phone: ${data.phone}`)
  if (data.email) lines.push(`Email: ${data.email}`)
  lines.push(`Postcode: ${data.postcode}`)
  lines.push(`Message: ${data.message}`)
  return lines.join('\n')
}

// Multi-step booking wizard (Book a Clean). Labels (not slugs) for services
// and property type, human-readable date/time, and the on-screen estimate.
export function buildBookingMessage(
  data: BookingFormData,
  estimatedPrice: number,
  durationHours: number
): string {
  const serviceLabels = data.services
    .map((id) => BOOKING_SERVICES.find((s) => s.id === id)?.label ?? id)
    .join(', ')
  const propertyLabel =
    PROPERTY_TYPE_OPTIONS.find((p) => p.value === data.propertyType)?.label ??
    data.propertyType
  const dateStr = new Date(`${data.scheduledDate}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const timeStr = formatTime24to12(data.scheduledTime)

  const lines = ['New booking request — R.R.M External Cleaning']
  lines.push(`Services: ${serviceLabels}`)
  const propertyLine =
    data.propertyType !== 'commercial' && data.bedroomCount
      ? `Property: ${propertyLabel} (${data.bedroomCount} bedrooms)`
      : `Property: ${propertyLabel}`
  lines.push(propertyLine)
  lines.push(`Preferred date: ${dateStr} at ${timeStr}`)
  if (estimatedPrice > 0) {
    lines.push(`Estimated price: from £${estimatedPrice} (approx. ${durationHours} hrs)`)
  }
  lines.push(`Name: ${data.customer.name}`)
  lines.push(`Phone: ${data.customer.phone}`)
  lines.push(`Email: ${data.customer.email}`)
  lines.push(`Postcode: ${data.customer.postalCode}`)
  lines.push(`Address: ${data.customer.address}`)
  if (data.customer.notes) lines.push(`Notes: ${data.customer.notes}`)
  return lines.join('\n')
}
