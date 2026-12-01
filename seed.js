require('dotenv').config();

const mongoose = require('mongoose');
const Event = require('./models/Event');

function daysFromNow(days, hour = 18) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

const sampleEvents = [
  {
    title: 'ورشة أساسيات تطوير الويب بـ Node.js و Express',
    description:
      'ورشة عملية لبناء واجهات برمجة التطبيقات (REST APIs) والاتصال بقاعدة بيانات MongoDB خطوة بخطوة مع تطبيق عملي مباشر.',
    date: daysFromNow(7, 17),
    location: 'القاهرة - مساحة عمل الإبداع',
    capacity: 40
  },
  {
    title: 'لقاء مجتمع المطورين (Tech Meetup): تصميم الأنظمة القابلة للتوسع',
    description:
      'لقاء تقني مفتوح لمناقشة أفضل ممارسات هندسة البرمجيات وتجارب المطورين في بناء وتشغيل المنصات الحديثة.',
    date: daysFromNow(14, 19),
    location: 'الإسكندرية - مركز التكنولوجيا',
    capacity: 80
  },
  {
    title: 'محاضرة مدخل إلى تجربة المستخدم (UX) وتصميم الواجهات العربية',
    description:
      'محاضرة تفاعلية تغطي أسس تصميم واجهات تدعم اللغة العربية (RTL) وتجربة الاستخدام على الهواتف والأجهزة المكتبية.',
    date: daysFromNow(21, 16),
    location: 'المنيا - قاعة المؤتمرات',
    capacity: 60
  }
];

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error('Missing MONGODB_URI in environment variables.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    let insertedCount = 0;
    for (const item of sampleEvents) {
      const exists = await Event.exists({ title: item.title });
      if (!exists) {
        await Event.create(item);
        insertedCount += 1;
      }
    }

    console.log(`Seed completed: ${insertedCount} event(s) added.`);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
