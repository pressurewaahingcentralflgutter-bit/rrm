'use client'

import { useState, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import { StepScope } from './StepScope'
import { StepSchedule } from './StepSchedule'
import { StepContact } from './StepContact'
import { BookingDrawer } from './BookingDrawer'
import { calculateEstimate } from '@/data/bookingServices'
import { bookingSchema } from '@/lib/bookingSchema'
import {
  buildBookingMessage,
  buildWhatsAppUrl,
  openWhatsApp,
} from '@/lib/whatsappBooking'
import type { ContactFormData } from '@/lib/bookingSchema'
import type { ServiceId, PropertyType, WizardFormState } from '@/types/booking'

const STEPS = [
  { label: 'Scope', description: 'Services & property' },
  { label: 'Schedule', description: 'Date & time' },
  { label: 'Details', description: 'Your information' },
] as const

const INITIAL_STATE: WizardFormState = {
  services: [],
  propertyType: '',
  bedroomCount: 2,
  scheduledDate: '',
  scheduledTime: '',
  name: '',
  phone: '',
  email: '',
  postalCode: '',
  address: '',
  notes: '',
}

export function BookingWizard() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [form, setForm] = useState<WizardFormState>(INITIAL_STATE)
  const [contactValid, setContactValid] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // After a successful submit we keep the WhatsApp URL so the confirmation
  // state can offer to open it again (e.g. if the popup was blocked).
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null)
  const [popupBlocked, setPopupBlocked] = useState(false)

  const { durationHours, estimatedPrice } = calculateEstimate(
    form.services,
    form.propertyType,
    form.propertyType !== 'commercial' ? form.bedroomCount : undefined
  )

  // Step 1 validation
  const step1Valid = form.services.length > 0 && form.propertyType !== ''

  // Step 2 validation
  const step2Valid = form.scheduledDate !== '' && form.scheduledTime !== ''

  const nextLabel =
    step === 1 ? 'Choose Date' : step === 2 ? 'Your Details' : 'Send via WhatsApp'

  const nextDisabled =
    (step === 1 && !step1Valid) ||
    (step === 2 && !step2Valid) ||
    (step === 3 && !contactValid)

  function goNext() {
    if (step < 3) {
      setStep((s) => (s + 1) as 1 | 2 | 3)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      handleSubmit()
    }
  }

  function goBack() {
    if (step > 1) {
      setStep((s) => (s - 1) as 1 | 2 | 3)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Step 3 submit. The "Send via WhatsApp" button is disabled unless the
  // contact step is valid, so this only runs with valid data — the
  // safeParse below is a safety net. We open WhatsApp with the full booking
  // details pre-filled; nothing is stored in a database.
  function handleSubmit() {
    setError(null)
    const data = {
      services: form.services,
      propertyType: form.propertyType as PropertyType,
      bedroomCount: form.propertyType !== 'commercial' ? form.bedroomCount : undefined,
      scheduledDate: form.scheduledDate,
      scheduledTime: form.scheduledTime,
      customer: {
        name: form.name,
        phone: form.phone,
        email: form.email,
        postalCode: form.postalCode,
        address: form.address,
        notes: form.notes || undefined,
      },
    }
    if (!bookingSchema.safeParse(data).success) {
      setError('Please check your details and try again.')
      return
    }
    const url = buildWhatsAppUrl(
      buildBookingMessage(data, estimatedPrice, durationHours)
    )
    setWhatsappUrl(url)
    setPopupBlocked(!openWhatsApp(url))
  }

  const handleContactChange = useCallback(
    (data: Partial<ContactFormData>, isValid: boolean) => {
      setForm((f) => ({
        ...f,
        name: data.name ?? f.name,
        phone: data.phone ?? f.phone,
        email: data.email ?? f.email,
        postalCode: data.postalCode ?? f.postalCode,
        address: data.address ?? f.address,
        notes: data.notes ?? f.notes,
      }))
      setContactValid(isValid)
    },
    []
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground px-4 pt-12 pb-8">
        <p className="text-sm font-medium text-white/60 mb-1">RRM External Cleaning</p>
        <h1 className="text-2xl font-bold">Book a Clean</h1>
        <p className="text-white/70 text-sm mt-1">Get an instant estimate — no obligation</p>
      </header>

      {/* Step indicator */}
      <div className="bg-primary/5 border-b border-border px-4 py-3">
        <div className="flex items-center gap-0 max-w-sm">
          {STEPS.map((s, i) => {
            const stepNum = (i + 1) as 1 | 2 | 3
            const isActive = step === stepNum
            const isDone = step > stepNum
            return (
              <div key={s.label} className="flex items-center flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all',
                      isDone
                        ? 'bg-accent text-accent-foreground'
                        : isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
                  </div>
                  <span
                    className={cn(
                      'text-xs font-medium truncate',
                      isActive ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'h-px flex-1 mx-2 transition-colors',
                      isDone ? 'bg-accent' : 'bg-border'
                    )}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Step content */}
      <main className="px-4 pt-6 pb-36">
        {whatsappUrl ? (
          /* Confirmation — WhatsApp is open (or blocked). The booking is
             only confirmed once the customer taps Send in WhatsApp and
             Roberto replies; we never claim it is confirmed here. */
          <div className="max-w-sm mx-auto text-center space-y-4 pt-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9 text-green-600" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Opening WhatsApp…</h2>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Your booking details are ready to send. Tap <strong>Send</strong> in
                WhatsApp to confirm your booking request — we&apos;ll reply to confirm
                your slot.
              </p>
            </div>
            {popupBlocked && (
              <p className="text-sm text-destructive font-medium">
                Your browser blocked the WhatsApp popup — tap the button below to
                open it.
              </p>
            )}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full h-12 text-base font-semibold rounded-xl bg-[#25D366] hover:bg-[#1eb856] text-white"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Open WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setForm(INITIAL_STATE)
                setStep(1)
                setContactValid(false)
                setWhatsappUrl(null)
                setPopupBlocked(false)
              }}
              className="text-sm font-medium text-muted-foreground underline underline-offset-2"
            >
              Make another booking
            </button>
          </div>
        ) : (
        <>
        <div
          className="animate-in fade-in-0 duration-200"
          key={step}
        >
          {step === 1 && (
            <StepScope
              selectedServices={form.services}
              propertyType={form.propertyType}
              bedroomCount={form.bedroomCount}
              onServicesChange={(services) => setForm((f) => ({ ...f, services }))}
              onPropertyTypeChange={(propertyType) => setForm((f) => ({ ...f, propertyType }))}
              onBedroomCountChange={(bedroomCount) => setForm((f) => ({ ...f, bedroomCount }))}
            />
          )}
          {step === 2 && (
            <StepSchedule
              durationHours={durationHours}
              selectedDate={form.scheduledDate}
              selectedTime={form.scheduledTime}
              onDateChange={(scheduledDate) => setForm((f) => ({ ...f, scheduledDate }))}
              onTimeChange={(scheduledTime) => setForm((f) => ({ ...f, scheduledTime }))}
            />
          )}
          {step === 3 && (
            <StepContact
              defaultValues={{
                name: form.name,
                phone: form.phone,
                email: form.email,
                postalCode: form.postalCode,
                address: form.address,
                notes: form.notes,
              }}
              onChange={handleContactChange}
            />
          )}
        </div>

        {error && (
          <div className="mt-4 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive font-medium">{error}</p>
          </div>
        )}
        </>
        )}
      </main>

      {/* Sticky bottom drawer — hidden once WhatsApp is open */}
      {!whatsappUrl && (
      <BookingDrawer
        step={step}
        services={form.services}
        propertyType={form.propertyType}
        bedroomCount={form.bedroomCount}
        durationHours={durationHours}
        estimatedPrice={estimatedPrice}
        scheduledDate={form.scheduledDate}
        scheduledTime={form.scheduledTime}
        onNext={goNext}
        onBack={goBack}
        nextLabel={nextLabel}
        nextDisabled={nextDisabled}
      />
      )}
    </div>
  )
}
