const requiredFields = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'eventType',
  'eventDate',
  'location',
  'message',
]

const allowedOrigins = new Set([
  'https://djuch.com',
  'https://www.djuch.com',
  'https://djuch.netlify.app',
])

const corsHeaders = {
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}


function corsHeadersForOrigin(origin) {
  return {
    ...corsHeaders,
    ...(allowedOrigins.has(origin) ? { 'Access-Control-Allow-Origin': origin } : {}),
  }
}

function json(statusCode, body, origin) {
  return {
    statusCode,
    headers: {
      ...corsHeadersForOrigin(origin),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  }
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function normalizeLead(raw) {
  const lead = {
    firstName: cleanString(raw.firstName),
    lastName: cleanString(raw.lastName),
    email: cleanString(raw.email).toLowerCase(),
    phone: cleanString(raw.phone),
    eventType: cleanString(raw.eventType),
    eventDate: cleanString(raw.eventDate),
    eventTime: cleanString(raw.eventTime),
    location: cleanString(raw.location),
    guestCount: cleanString(raw.guestCount),
    budget: cleanString(raw.budget),
    message: cleanString(raw.message),
    smsEmailConsent: raw.smsEmailConsent === true,
    source: cleanString(raw.source) || 'djuch-booking-form',
    pageUrl: cleanString(raw.pageUrl),
    userAgent: cleanString(raw.userAgent),
    submittedAt: cleanString(raw.submittedAt) || new Date().toISOString(),
  }

  return {
    ...lead,
    fullName: `${lead.firstName} ${lead.lastName}`.trim(),
    tags: ['DJUCH Booking Lead', lead.eventType].filter(Boolean),
  }
}

function validateLead(lead) {
  const errors = {}

  for (const field of requiredFields) {
    if (!lead[field]) errors[field] = 'Required'
  }

  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    errors.email = 'Enter a valid email'
  }

  if (!lead.smsEmailConsent) {
    errors.smsEmailConsent = 'Consent required'
  }

  return errors
}

// Bookings are stored in Netlify Forms (form "booking-inquiry", defined in public/booking-inquiry-form.html).
// Netlify keeps every submission (Forms tab); the alert email goes out via Resend (sendBookingAlert below).
// GoHighLevel is no longer used (Handyman, 2026-11-28, Uchenna: GHL cancelled before Dec 1).
const FORM_NAME = 'booking-inquiry'
const FORM_FIELDS = ['firstName', 'lastName', 'email', 'phone', 'eventType', 'eventDate', 'eventTime', 'location', 'guestCount', 'budget', 'message', 'pageUrl', 'submittedAt']

async function saveToNetlifyForms(lead, siteUrl, fetchImpl = fetch) {
  const body = new URLSearchParams({ 'form-name': FORM_NAME })
  for (const field of FORM_FIELDS) body.set(field, lead[field] || '')
  body.set('consent', lead.smsEmailConsent ? 'yes' : 'no')
  const response = await fetchImpl(`${siteUrl.replace(/\/$/, '')}/booking-inquiry-form.html`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    redirect: 'manual',
  })
  if (response.status >= 400) throw new Error(`Netlify Forms save failed: ${response.status}`)
}

// Booking alert email via Resend (Handyman, 2026-11-29): Netlify's own form email never arrived, so the
// function sends the alert itself. Fail-open: the booking is already saved in Netlify Forms.
// Env: RESEND_API_KEY (sending-only key), optional BOOKING_ALERT_TO / BOOKING_ALERT_FROM.
const ALERT_TO = 'uchpromo@gmail.com'
const ALERT_FROM = 'DJ UCH Bookings <bookings@djuch.com>'

function bookingAlertEmail(lead, env = process.env) {
  const oneLine = (value) => String(value || '').replace(/[\r\n]+/g, ' ').trim()
  const rows = [
    ['Name', lead.fullName], ['Email', lead.email], ['Phone', lead.phone],
    ['Event type', lead.eventType], ['Event date', lead.eventDate], ['Start time', lead.eventTime],
    ['Location', lead.location], ['Guests', lead.guestCount], ['Budget', lead.budget],
    ['Consent to follow-up', lead.smsEmailConsent ? 'yes' : 'no'], ['Page', lead.pageUrl], ['Submitted', lead.submittedAt],
  ]
  const text = [
    'New booking inquiry from djuch.com',
    '',
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${oneLine(v)}`),
    '',
    'Message:',
    lead.message,
    '',
    'Reply to this email to answer them directly. All bookings are also saved in Netlify > djuch > Forms > booking-inquiry.',
  ].join('\n')
  return {
    from: env.BOOKING_ALERT_FROM || ALERT_FROM,
    to: [env.BOOKING_ALERT_TO || ALERT_TO],
    reply_to: lead.email,
    subject: oneLine(`New booking inquiry: ${lead.fullName} – ${lead.eventType}, ${lead.eventDate}`).slice(0, 200),
    text,
  }
}

async function sendBookingAlert(lead, env = process.env, fetchImpl = fetch) {
  if (!env.RESEND_API_KEY) {
    console.error('Booking alert not sent: RESEND_API_KEY is not set (booking is saved in Netlify Forms)')
    return false
  }
  try {
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingAlertEmail(lead, env)),
    })
    if (!response.ok) throw new Error(`Resend responded ${response.status}`)
    const { id } = await response.json().catch(() => ({}))
    console.log(`Booking alert sent (resend id ${id || 'unknown'})`)
    return true
  } catch (error) {
    console.error('Booking alert failed (booking is saved in Netlify Forms):', error instanceof Error ? error.message : error)
    return false
  }
}

exports.saveToNetlifyForms = saveToNetlifyForms
exports.bookingAlertEmail = bookingAlertEmail
exports.sendBookingAlert = sendBookingAlert
exports.handler = async function handler(event) {
  const origin = event.headers?.origin || event.headers?.Origin || ''

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeadersForOrigin(origin), body: '' }
  }

  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Method not allowed' }, origin)
  }

  let payload
  try {
    payload = JSON.parse(event.body || '{}')
  } catch {
    return json(400, { error: 'Invalid JSON payload' }, origin)
  }

  if (cleanString(payload.companyWebsite)) {
    return json(200, { ok: true }, origin)
  }

  const lead = normalizeLead(payload)
  const errors = validateLead(lead)

  if (Object.keys(errors).length > 0) {
    return json(400, { error: 'Validation failed', errors }, origin)
  }

  try {
    await saveToNetlifyForms(lead, process.env.URL || 'https://djuch.com')
  } catch (error) {
    console.error(error)
    return json(502, { error: 'Booking intake failed' }, origin)
  }

  await sendBookingAlert(lead)
  return json(200, { ok: true }, origin)
}
