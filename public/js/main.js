document.addEventListener('DOMContentLoaded', () => {
  const alertBox = document.getElementById('alertBox');
  const loadingBox = document.getElementById('loadingBox');
  const emptyBox = document.getElementById('emptyBox');
  const eventsGrid = document.getElementById('eventsGrid');
  const { formatArabicDate, showAlert, createMetaItem } = window.HaderUtils;

  function renderEventCard(event) {
    const card = document.createElement('article');
    card.className = 'card event-card';

    const top = document.createElement('div');

    const title = document.createElement('h2');
    title.textContent = event.title;

    const metaList = document.createElement('ul');
    metaList.className = 'meta-list';
    metaList.append(
      createMetaItem('التاريخ', formatArabicDate(event.date)),
      createMetaItem('المكان', event.location),
      createMetaItem('الأماكن المتاحة', `${event.availableSeats} من ${event.capacity}`)
    );

    top.append(title, metaList);

    const footer = document.createElement('div');
    footer.style.display = 'flex';
    footer.style.alignItems = 'center';
    footer.style.justifyContent = 'space-between';
    footer.style.gap = '10px';
    footer.style.flexWrap = 'wrap';

    const badge = document.createElement('span');
    if (event.availableSeats > 0) {
      badge.className = 'badge badge-available';
      badge.textContent = 'التسجيل متاح';
    } else {
      badge.className = 'badge badge-full';
      badge.textContent = 'مكتمل العدد';
    }

    const detailsLink = document.createElement('a');
    detailsLink.href = `/event.html?id=${encodeURIComponent(event._id)}`;
    detailsLink.className = 'btn btn-primary btn-sm';
    detailsLink.textContent = 'التفاصيل والتسجيل';

    footer.append(badge, detailsLink);
    card.append(top, footer);
    return card;
  }

  async function loadEvents() {
    try {
      const response = await fetch('/api/events');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'تعذر تحميل الفعاليات');
      }

      loadingBox.classList.add('hidden');

      if (!Array.isArray(data) || data.length === 0) {
        emptyBox.classList.remove('hidden');
        return;
      }

      eventsGrid.replaceChildren(...data.map(renderEventCard));
      eventsGrid.classList.remove('hidden');
    } catch (err) {
      loadingBox.classList.add('hidden');
      showAlert(alertBox, err.message || 'حدث خطأ أثناء تحميل الفعاليات');
    }
  }

  loadEvents();
});
