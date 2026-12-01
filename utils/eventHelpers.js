const mongoose = require('mongoose');
const Registration = require('../models/Registration');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[0-9+\-\s()]{7,20}$/;

/**
 * Validates whether a string is a valid MongoDB ObjectId.
 */
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Aggregates registration counts for an array of event IDs in a single query.
 * Returns a Map from eventId string to registration count.
 */
async function getRegistrationCountsMap(eventIds) {
  if (!eventIds.length) return new Map();

  const counts = await Registration.aggregate([
    { $match: { eventId: { $in: eventIds } } },
    { $group: { _id: '$eventId', count: { $sum: 1 } } }
  ]);

  return new Map(counts.map((item) => [item._id.toString(), item.count]));
}

/**
 * Validates and normalizes event creation/update payload on the server.
 */
function validateEventPayload(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  const parsedDate = body.date ? new Date(body.date) : null;
  const capacity = Number(body.capacity);

  if (!title || title.length < 2 || title.length > 200) {
    return { error: 'عنوان الفعالية مطلوب ويجب أن يكون بين 2 و 200 حرف' };
  }
  if (!description || description.length < 5 || description.length > 3000) {
    return { error: 'تفاصيل الفعالية مطلوبة ويجب أن تكون 5 أحرف على الأقل' };
  }
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    return { error: 'تاريخ الفعالية غير صالح' };
  }
  if (!location || location.length < 2 || location.length > 200) {
    return { error: 'مكان الفعالية مطلوب ويجب أن يكون بين 2 و 200 حرف' };
  }
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100000) {
    return { error: 'السعة الاستيعابية يجب أن تكون رقماً صحيحاً أكبر من صفر' };
  }

  return {
    data: {
      title,
      description,
      date: parsedDate,
      location,
      capacity
    }
  };
}

/**
 * Validates and normalizes visitor registration payload on the server.
 */
function validateRegistrationPayload(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';

  if (!name || name.length < 2 || name.length > 120) {
    return { error: 'الاسم الكامل مطلوب (حرفان على الأقل)' };
  }
  if (!email || !EMAIL_REGEX.test(email) || email.length > 160) {
    return { error: 'البريد الإلكتروني غير صالح' };
  }
  const digitCount = phone.replace(/\D/g, '').length;
  if (!phone || !PHONE_ALLOWED_REGEX.test(phone) || digitCount < 7) {
    return { error: 'رقم الهاتف غير صالح' };
  }

  return {
    data: { name, email, phone }
  };
}

module.exports = {
  isValidObjectId,
  getRegistrationCountsMap,
  validateEventPayload,
  validateRegistrationPayload
};
