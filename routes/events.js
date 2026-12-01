const crypto = require('crypto');
const express = require('express');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const {
  isValidObjectId,
  getRegistrationCountsMap,
  validateRegistrationPayload
} = require('../utils/eventHelpers');

const router = express.Router();

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a unique-looking HADER-XXXXXX registration code using cryptographic randomness.
 */
function generateRegistrationCode() {
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `HADER-${suffix}`;
}

/**
 * GET /api/events
 * Returns all upcoming (non-expired) events with computed availableSeats.
 */
router.get('/', async (req, res, next) => {
  try {
    const now = new Date();
    const events = await Event.find({ date: { $gt: now } })
      .sort({ date: 1 })
      .lean();

    const eventIds = events.map((event) => event._id);
    const countsMap = await getRegistrationCountsMap(eventIds);

    const result = events.map((event) => {
      const used = countsMap.get(event._id.toString()) || 0;
      return {
        _id: event._id,
        title: event.title,
        date: event.date,
        location: event.location,
        capacity: event.capacity,
        availableSeats: Math.max(0, event.capacity - used)
      };
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/events/:id
 * Returns full details for a single event including availableSeats.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'معرّف الفعالية غير صالح' });
    }

    const event = await Event.findById(id).lean();
    if (!event) {
      return res.status(404).json({ message: 'الفعالية غير موجودة' });
    }

    const registrationsCount = await Registration.countDocuments({ eventId: event._id });
    const availableSeats = Math.max(0, event.capacity - registrationsCount);

    return res.json({
      _id: event._id,
      title: event.title,
      description: event.description,
      date: event.date,
      location: event.location,
      capacity: event.capacity,
      availableSeats
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/events/:id/register
 * Registers a visitor for an event while enforcing all business rules on the server:
 * valid inputs, existing event, non-expired date, capacity limit, and unique email per event.
 */
router.post('/:id/register', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'معرّف الفعالية غير صالح' });
    }

    const { error, data } = validateRegistrationPayload(req.body || {});
    if (error) {
      return res.status(400).json({ message: error });
    }

    const event = await Event.findById(id).lean();
    if (!event) {
      return res.status(404).json({ message: 'الفعالية غير موجودة' });
    }

    if (new Date(event.date) <= new Date()) {
      return res.status(400).json({ message: 'انتهى تاريخ هذه الفعالية ولا يمكن التسجيل فيها' });
    }

    const existing = await Registration.findOne({
      eventId: event._id,
      email: data.email
    }).lean();

    if (existing) {
      return res.status(409).json({ message: 'هذا البريد الإلكتروني مسجل بالفعل في هذه الفعالية' });
    }

    const currentCount = await Registration.countDocuments({ eventId: event._id });
    if (currentCount >= event.capacity) {
      return res.status(409).json({ message: 'عذراً، اكتملت جميع الأماكن المتاحة لهذه الفعالية' });
    }

    // Retry only if a generated registrationCode collides (extremely rare)
    let created = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const registrationCode = generateRegistrationCode();
      try {
        created = await Registration.create({
          eventId: event._id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          registrationCode
        });
        break;
      } catch (err) {
        if (err && err.code === 11000) {
          const dupKeys = Object.keys(err.keyPattern || {});
          if (dupKeys.includes('registrationCode') && attempt < 4) {
            continue;
          }
          return res.status(409).json({ message: 'هذا البريد الإلكتروني مسجل بالفعل في هذه الفعالية' });
        }
        throw err;
      }
    }

    // Guard against concurrent registrations exceeding event capacity
    const updatedCount = await Registration.countDocuments({ eventId: event._id });
    if (updatedCount > event.capacity) {
      await Registration.deleteOne({ _id: created._id });
      return res.status(409).json({ message: 'عذراً، اكتملت جميع الأماكن المتاحة لهذه الفعالية' });
    }

    return res.status(201).json({
      message: 'Registration successful',
      registrationCode: created.registrationCode
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
