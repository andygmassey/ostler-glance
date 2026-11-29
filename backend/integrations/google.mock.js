// Google Workspace MOCK mode (default; no OAuth keys required).
//
// Canned responses in the real Google API shapes, so the entire demo
// loop (Calendar recall -> Gmail act -> Contacts farming write) runs
// end-to-end anywhere. The fiction stays in backend/world.js; this
// module dresses it in Google API response shapes. With OAuth keys in
// .env, integrations/google.js takes over and this module is unused.
// GET /v1/integrations/status reports 'mock' in this mode, 'live' with
// keys. The film shows product intent; this endpoint and the README
// carry the runtime truth.

import { EVENTS, PEOPLE, ACTIONS } from '../world.js'

export function mockCalendarNextEvent() {
  const upcoming = Object.values(EVENTS)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0]
  if (!upcoming) return null
  const known = upcoming.attendees.filter((id) => PEOPLE[id])
  return {
    // Google Calendar events.list shape (the fields the app contract uses)
    id: upcoming.event_id ?? upcoming.id,
    summary: upcoming.title,
    location: upcoming.location,
    start: { dateTime: upcoming.starts_at },
    attendees: known.map((id) => ({
      displayName: PEOPLE[id].full_name,
      email: PEOPLE[id].email,
      responseStatus: 'accepted',
    })),
  }
}

export async function mockGmailDraftAndSend({ to, subject }) {
  return {
    draftId: `draft_mock_${Date.now().toString(36)}`,
    sent: true,
    to,
    subject,
  }
}

export async function mockContactsSavePerson({ name, company }) {
  return { resourceName: `people/mock_${name.toLowerCase().replace(/[^a-z]+/g, '_')}` }
}

export function mockActionFor(actionId) {
  return Object.values(ACTIONS).flat().find((a) => a.id === actionId) ?? null
}
