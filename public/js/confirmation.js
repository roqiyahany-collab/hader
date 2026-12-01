document.addEventListener('DOMContentLoaded', () => {
  const confirmationCard = document.getElementById('confirmationCard');
  const missingCard = document.getElementById('missingCard');
  const registrationCodeEl = document.getElementById('registrationCode');
  const summaryBox = document.getElementById('summaryBox');
  const summaryList = document.getElementById('summaryList');
  const copyCodeBtn = document.getElementById('copyCodeBtn');
  const copyFeedback = document.getElementById('copyFeedback');

  const { formatArabicDate, createMetaItem } = window.HaderUtils;
  const params = new URLSearchParams(window.location.search);
  const urlCode = params.get('code');

  let stored = null;
  try {
    const raw = sessionStorage.getItem('hader_last_registration');
    if (raw) {
      stored = JSON.parse(raw);
    }
  } catch {
    stored = null;
  }

  const code = (stored && stored.registrationCode) || urlCode;
  if (!code) {
    missingCard.classList.remove('hidden');
    return;
  }

  registrationCodeEl.textContent = code;
  confirmationCard.classList.remove('hidden');

  if (stored && stored.registrationCode === code) {
    const items = [];
    if (stored.eventTitle) items.push(createMetaItem('الفعالية', stored.eventTitle));
    if (stored.eventDate) items.push(createMetaItem('التاريخ', formatArabicDate(stored.eventDate)));
    if (stored.eventLocation) items.push(createMetaItem('المكان', stored.eventLocation));
    if (stored.name) items.push(createMetaItem('الاسم', stored.name));
    if (stored.email) items.push(createMetaItem('البريد الإلكتروني', stored.email));

    if (items.length > 0) {
      summaryList.replaceChildren(...items);
      summaryBox.classList.remove('hidden');
    }
  }

  copyCodeBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      copyFeedback.classList.remove('hidden');
      setTimeout(() => copyFeedback.classList.add('hidden'), 2500);
    } catch {
      copyFeedback.textContent = 'يمكنك نسخ الكود يدوياً';
      copyFeedback.classList.remove('hidden');
    }
  });
});
