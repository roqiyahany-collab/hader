document.addEventListener('DOMContentLoaded', () => {
  const pageAlert = document.getElementById('pageAlert');
  const loadingBox = document.getElementById('loadingBox');
  const detailsLayout = document.getElementById('detailsLayout');
  const eventTitle = document.getElementById('eventTitle');
  const seatsBadge = document.getElementById('seatsBadge');
  const eventMeta = document.getElementById('eventMeta');
  const eventDescription = document.getElementById('eventDescription');
  const formAlert = document.getElementById('formAlert');
  const closedNotice = document.getElementById('closedNotice');
  const registerForm = document.getElementById('registerForm');
  const submitBtn = document.getElementById('submitBtn');

  const { formatArabicDate, showAlert, hideAlert, createMetaItem } = window.HaderUtils;
  const params = new URLSearchParams(window.location.search);
  const eventId = params.get('id');

  let loadedEvent = null;

  function setRegistrationUnavailable(message) {
    closedNotice.textContent = message;
    closedNotice.classList.remove('hidden');
    registerForm.classList.add('hidden');
  }

  function renderEventDetails(event) {
    loadedEvent = event;
    document.title = `حاضر | ${event.title}`;
    eventTitle.textContent = event.title;
    eventDescription.textContent = event.description;

    const isExpired = new Date(event.date) <= new Date();
    const isFull = event.availableSeats <= 0;

    if (isExpired) {
      seatsBadge.className = 'badge badge-expired';
      seatsBadge.textContent = 'فعالية منتهية';
      setRegistrationUnavailable('انتهى تاريخ هذه الفعالية ولا يمكن التسجيل فيها.');
    } else if (isFull) {
      seatsBadge.className = 'badge badge-full';
      seatsBadge.textContent = 'مكتمل العدد';
      setRegistrationUnavailable('اكتملت جميع الأماكن المتاحة لهذه الفعالية.');
    } else {
      seatsBadge.className = 'badge badge-available';
      seatsBadge.textContent = `متاح ${event.availableSeats} مقعد`;
    }

    eventMeta.replaceChildren(
      createMetaItem('التاريخ والوقت', formatArabicDate(event.date)),
      createMetaItem('المكان', event.location),
      createMetaItem('الأماكن المتاحة', `${event.availableSeats} من ${event.capacity}`)
    );

    loadingBox.classList.add('hidden');
    detailsLayout.classList.remove('hidden');
  }

  async function loadEvent() {
    if (!eventId) {
      loadingBox.classList.add('hidden');
      showAlert(pageAlert, 'لم يتم تحديد الفعالية المطلوبة.');
      return;
    }

    try {
      const response = await fetch(`/api/events/${encodeURIComponent(eventId)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'تعذر تحميل تفاصيل الفعالية');
      }

      renderEventDetails(data);
    } catch (err) {
      loadingBox.classList.add('hidden');
      showAlert(pageAlert, err.message || 'حدث خطأ أثناء تحميل تفاصيل الفعالية');
    }
  }

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(formAlert);

    const name = document.getElementById('nameInput').value.trim();
    const email = document.getElementById('emailInput').value.trim();
    const phone = document.getElementById('phoneInput').value.trim();

    if (!name || !email || !phone) {
      showAlert(formAlert, 'يرجى تعبئة جميع الحقول المطلوبة.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري التسجيل...';

    try {
      const response = await fetch(`/api/events/${encodeURIComponent(eventId)}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'تعذر إتمام التسجيل');
      }

      sessionStorage.setItem(
        'hader_last_registration',
        JSON.stringify({
          registrationCode: data.registrationCode,
          eventTitle: loadedEvent ? loadedEvent.title : '',
          eventDate: loadedEvent ? loadedEvent.date : '',
          eventLocation: loadedEvent ? loadedEvent.location : '',
          name,
          email
        })
      );

      window.location.href = `/confirmation.html?code=${encodeURIComponent(data.registrationCode)}`;
    } catch (err) {
      showAlert(formAlert, err.message || 'حدث خطأ أثناء التسجيل');
      submitBtn.disabled = false;
      submitBtn.textContent = 'تأكيد التسجيل';
    }
  });

  loadEvent();
});
