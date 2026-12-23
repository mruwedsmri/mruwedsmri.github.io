import { SITE_CONFIG } from '../config/site.js';

function toIcsUtc(isoString) {
  return new Date(isoString).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Generates and triggers download of an .ics calendar invite for a wedding event.
 */
export function downloadEventIcs(event) {
  const { partnerOne, partnerTwo } = SITE_CONFIG.couple;
  const uid = `${event.id}-2027@mruwedsmri.github.io`;
  const nowStamp = toIcsUtc(new Date().toISOString());

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mrunal and Mrinal//Wedding Invite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toIcsUtc(event.startIso)}`,
    `DTEND:${toIcsUtc(event.endIso)}`,
    `SUMMARY:${escapeIcsText(`${partnerOne} & ${partnerTwo} — ${event.title}`)}`,
    `LOCATION:${escapeIcsText(event.venueAddress)}`,
    `DESCRIPTION:${escapeIcsText(`${event.mealDisplay}. ${event.description} Dress code: ${event.dressCode}.`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}-feb-mar-2027.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
