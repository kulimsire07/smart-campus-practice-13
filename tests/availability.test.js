import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRoomAvailability } from '../src/availability.js';
import { FICTIONAL_BOOKINGS, REFERENCE_NOW_MINUTES } from '../src/bookingsData.js';

test('AC1: rejects start time at or before reference now (09:00)', () => {
  const res = checkRoomAvailability({ startMinutes: 540, durationMinutes: 60, nowMinutes: REFERENCE_NOW_MINUTES, isBlocked: false, bookings: FICTIONAL_BOOKINGS });
  assert.equal(res.isAvailable, false);
  assert.equal(res.reasonCode, 'PAST_START_TIME');
});

test('AC2: rejects duration of 0 minutes', () => {
  const res = checkRoomAvailability({ startMinutes: 660, durationMinutes: 0, nowMinutes: REFERENCE_NOW_MINUTES, isBlocked: false, bookings: FICTIONAL_BOOKINGS });
  assert.equal(res.isAvailable, false);
  assert.equal(res.reasonCode, 'INVALID_DURATION');
});

test('AC2: accepts boundary duration of 120 minutes', () => {
  const res = checkRoomAvailability({ startMinutes: 660, durationMinutes: 120, nowMinutes: REFERENCE_NOW_MINUTES, isBlocked: false, bookings: FICTIONAL_BOOKINGS });
  assert.equal(res.isAvailable, true);
  assert.equal(res.reasonCode, 'AVAILABLE');
});

test('AC3: rejects overlapping booking (10:30-11:30)', () => {
  const res = checkRoomAvailability({ startMinutes: 630, durationMinutes: 60, nowMinutes: REFERENCE_NOW_MINUTES, isBlocked: false, bookings: FICTIONAL_BOOKINGS });
  assert.equal(res.isAvailable, false);
  assert.equal(res.reasonCode, 'BOOKING_OVERLAP');
});

test('AC3: allows adjacent touching interval (11:00-12:00)', () => {
  const res = checkRoomAvailability({ startMinutes: 660, durationMinutes: 60, nowMinutes: REFERENCE_NOW_MINUTES, isBlocked: false, bookings: FICTIONAL_BOOKINGS });
  assert.equal(res.isAvailable, true);
  assert.equal(res.reasonCode, 'AVAILABLE');
});

test('AC4: rejects blocked room even for free slot', () => {
  const res = checkRoomAvailability({ startMinutes: 660, durationMinutes: 60, nowMinutes: REFERENCE_NOW_MINUTES, isBlocked: true, bookings: FICTIONAL_BOOKINGS });
  assert.equal(res.isAvailable, false);
  assert.equal(res.reasonCode, 'ROOM_BLOCKED');
});

test('AC5: keeps fictional bookings unchanged after checks', () => {
  const snapshotBefore = JSON.stringify(FICTIONAL_BOOKINGS);
  checkRoomAvailability({ startMinutes: 660, durationMinutes: 60, nowMinutes: REFERENCE_NOW_MINUTES, isBlocked: false, bookings: FICTIONAL_BOOKINGS });
  assert.equal(JSON.stringify(FICTIONAL_BOOKINGS), snapshotBefore);
});

test('AC2 & AC6 (Issue #2): rejects 121-minute duration with explicit 120-minute cap feedback', () => {
  const snapshotBefore = JSON.stringify(FICTIONAL_BOOKINGS);
  const res = checkRoomAvailability({
    startMinutes: 660,
    durationMinutes: 121,
    nowMinutes: REFERENCE_NOW_MINUTES,
    isBlocked: false,
    bookings: FICTIONAL_BOOKINGS
  });
  assert.equal(res.isAvailable, false);
  assert.equal(res.reasonCode, 'INVALID_DURATION');
  assert.match(res.message, /cannot exceed 120 minutes/i);
  assert.match(res.message, /121 minutes/i);
  assert.equal(JSON.stringify(FICTIONAL_BOOKINGS), snapshotBefore);
});
