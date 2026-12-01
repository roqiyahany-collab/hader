const crypto = require('crypto');
const express = require('express');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const {
  ADMIN_COOKIE_NAME,
  ADMIN_COOKIE_VALUE,
  getAdminCookieOptions,
  requireAdmin
} = require('../middleware/auth');
const {
  isValidObjectId,
  getRegistrationCountsMap,
  validateEventPayload
} = require('../utils/eventHelpers');

const router = express.Router();

/**
 * Constant-time password comparison using SHA-256 digests to avoid length leaks.
 */
function verifyAdminPassword(inputPassword, expectedPassword) {
  if (typeof inputPassword !== 'string' || !expectedPassword) {
    return false;
  }
  const inputDigest = crypto.createHash('sha256').update(inputPassword).digest();
  const expectedDigest = crypto.createHash('sha256').update(expectedPassword).digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

/**
 * POST /api/admin/login
 * Validates admin password against process.env.ADMIN_PASSWORD and sets a signed httpOnly cookie.
 */
router.post('/login', (req, res) => {
  const { password } = req.body || {};
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedPassword) {
    return res.status(500).json({ message: 'إعدادات كلمة مرور الأدمن غير مكتملة على السيرفر' });
  }

  if (!verifyAdminPassword(password, expectedPassword)) {
    return res.status(401).json({ message: 'Invalid password' });
  }

  res.cookie(ADMIN_COOKIE_NAME, ADMIN_COOKIE_VALUE, getAdminCookieOptions(req));
  return res.json({ message: 'Login successful' });
});

/**
 * POST /api/admin/logout
 * Clears the admin session cookie.
 */
router.post('/logout', requireAdmin, (req, res) => {
  const options = getAdminCookieOptions(req);
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: options.httpOnly,
    signed: options.signed,
    sameSite: options.sameSite,
    secure: options.secure
  });
  return res.json({ message: 'Logout successful' });
});

/**
 * GET /api/admin/events
 * Returns all events (upcoming and expired) with registration counts for admin management.
 */
router.get('/events', requireAdmin, async (req, res, next) => {
  try {
    const events = await Event.find().sort({ date: -1 }).lean();
    const eventIds = events.map((event) => event._id);
    const countsMap = await getRegistrationCountsMap(eventIds);

    const result = events.map((event) => {
      const registrationsCount = countsMap.get(event._id.toString()) || 0;
      return {
        ...event,
        registrationsCount,
        availableSeats: Math.max(0, event.capacity - registrationsCount)
      };
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/admin/events
 * Creates a new event after server-side validation.
 */
router.post('/events', requireAdmin, async (req, res, next) => {
  try {
    const { error, data } = validateEventPayload(req.body || {});
    if (error) {
      return res.status(400).json({ message: error });
    }

    const event = await Event.create(data);
    return res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PUT /api/admin/events/:id
 * Updates an existing event while ensuring capacity cannot drop below current registrations.
 */
router.put('/events/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'معرّف الفعالية غير صالح' });
    }

    const { error, data } = validateEventPayload(req.body || {});
    if (error) {
      return res.status(400).json({ message: error });
    }

    const existingEvent = await Event.findById(id);
    if (!existingEvent) {
      return res.status(404).json({ message: 'الفعالية غير موجودة' });
    }

    const registrationsCount = await Registration.countDocuments({ eventId: existingEvent._id });
    if (data.capacity < registrationsCount) {
      return res.status(400).json({
        message: `لا يمكن تقليل السعة عن عدد المسجلين الحاليين (${registrationsCount})`
      });
    }

    existingEvent.title = data.title;
    existingEvent.description = data.description;
    existingEvent.date = data.date;
    existingEvent.location = data.location;
    existingEvent.capacity = data.capacity;
    await existingEvent.save();

    return res.json({
      message: 'Event updated successfully',
      event: existingEvent
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/admin/events/:id
 * Deletes an event and all of its associated registrations.
 */
router.delete('/events/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'معرّف الفعالية غير صالح' });
    }

    const deleted = await Event.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'الفعالية غير موجودة' });
    }

    await Registration.deleteMany({ eventId: deleted._id });

    return res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/events/:id/registrations
 * Returns all registrants for the specified event.
 */
router.get('/events/:id/registrations', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'معرّف الفعالية غير صالح' });
    }

    const event = await Event.findById(id).lean();
    if (!event) {
      return res.status(404).json({ message: 'الفعالية غير موجودة' });
    }

    const registrations = await Registration.find({ eventId: event._id })
      .select('name email phone registrationCode -_id')
      .sort({ createdAt: -1 })
      .lean();

    return res.json(registrations);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
