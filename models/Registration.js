const mongoose = require('mongoose');

/**
 * Registration schema linking a visitor registration to a specific Event.
 * Enforces one registration per email per event via a unique compound index.
 */
const registrationSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'معرّف الفعالية مطلوب']
  },
  name: {
    type: String,
    required: [true, 'الاسم مطلوب'],
    trim: true,
    maxlength: [120, 'الاسم يجب ألا يتجاوز 120 حرفاً']
  },
  email: {
    type: String,
    required: [true, 'البريد الإلكتروني مطلوب'],
    trim: true,
    lowercase: true,
    maxlength: [160, 'البريد الإلكتروني يجب ألا يتجاوز 160 حرفاً']
  },
  phone: {
    type: String,
    required: [true, 'رقم الهاتف مطلوب'],
    trim: true,
    maxlength: [30, 'رقم الهاتف يجب ألا يتجاوز 30 حرفاً']
  },
  registrationCode: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent duplicate registrations for the same email within the same event
registrationSchema.index({ eventId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
