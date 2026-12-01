const mongoose = require('mongoose');

/**
 * Event schema representing workshops, lectures, and meetups on Hader.
 */
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'عنوان الفعالية مطلوب'],
      trim: true,
      maxlength: [200, 'عنوان الفعالية يجب ألا يتجاوز 200 حرف']
    },
    description: {
      type: String,
      required: [true, 'تفاصيل الفعالية مطلوبة'],
      trim: true,
      maxlength: [3000, 'تفاصيل الفعالية يجب ألا تتجاوز 3000 حرف']
    },
    date: {
      type: Date,
      required: [true, 'تاريخ الفعالية مطلوب']
    },
    location: {
      type: String,
      required: [true, 'مكان الفعالية مطلوب'],
      trim: true,
      maxlength: [200, 'مكان الفعالية يجب ألا يتجاوز 200 حرف']
    },
    capacity: {
      type: Number,
      required: [true, 'السعة الاستيعابية مطلوبة'],
      min: [1, 'السعة الاستيعابية يجب أن تكون 1 على الأقل']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Event', eventSchema);
