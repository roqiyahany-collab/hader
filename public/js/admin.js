document.addEventListener('DOMContentLoaded', () => {
  const adminLoading = document.getElementById('adminLoading');
  const adminContent = document.getElementById('adminContent');
  const logoutBtn = document.getElementById('logoutBtn');

  const formHeading = document.getElementById('formHeading');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const eventFormAlert = document.getElementById('eventFormAlert');
  const eventForm = document.getElementById('eventForm');
  const editingEventId = document.getElementById('editingEventId');
  const titleInput = document.getElementById('titleInput');
  const locationInput = document.getElementById('locationInput');
  const dateInput = document.getElementById('dateInput');
  const capacityInput = document.getElementById('capacityInput');
  const descriptionInput = document.getElementById('descriptionInput');
  const saveEventBtn = document.getElementById('saveEventBtn');

  const eventsAlert = document.getElementById('eventsAlert');
  const noEventsBox = document.getElementById('noEventsBox');
  const eventsTableWrapper = document.getElementById('eventsTableWrapper');
  const eventsTableBody = document.getElementById('eventsTableBody');

  const registrantsSection = document.getElementById('registrantsSection');
  const registrantsEventSelect = document.getElementById('registrantsEventSelect');
  const registrantsAlert = document.getElementById('registrantsAlert');
  const registrantsEmpty = document.getElementById('registrantsEmpty');
  const registrantsTableWrapper = document.getElementById('registrantsTableWrapper');
  const registrantsTableBody = document.getElementById('registrantsTableBody');

  const { formatArabicDate, showAlert, hideAlert } = window.HaderUtils;
  let allEvents = [];

  function redirectToLogin() {
    window.location.href = '/admin-login.html';
  }

  function toLocalDatetimeValue(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    const offsetMs = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
  }

  function resetFormMode() {
    editingEventId.value = '';
    eventForm.reset();
    formHeading.textContent = 'إضافة فعالية جديدة';
    saveEventBtn.textContent = 'إضافة الفعالية';
    cancelEditBtn.classList.add('hidden');
  }

  function startEditEvent(event) {
    hideAlert(eventFormAlert);
    editingEventId.value = event._id;
    titleInput.value = event.title;
    locationInput.value = event.location;
    dateInput.value = toLocalDatetimeValue(event.date);
    capacityInput.value = event.capacity;
    descriptionInput.value = event.description;

    formHeading.textContent = `تعديل الفعالية: ${event.title}`;
    saveEventBtn.textContent = 'حفظ التعديلات';
    cancelEditBtn.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getStatusBadge(event) {
    const badge = document.createElement('span');
    const isExpired = new Date(event.date) <= new Date();
    if (isExpired) {
      badge.className = 'badge badge-expired';
      badge.textContent = 'منتهية';
    } else if (event.availableSeats <= 0) {
      badge.className = 'badge badge-full';
      badge.textContent = 'مكتملة';
    } else {
      badge.className = 'badge badge-available';
      badge.textContent = 'متاحة';
    }
    return badge;
  }

  function renderEventsSelect(events) {
    const previousSelection = registrantsEventSelect.value;
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'اختر فعالية لعرض المسجلين...';

    const options = events.map((event) => {
      const opt = document.createElement('option');
      opt.value = event._id;
      opt.textContent = `${event.title} (${event.registrationsCount} مسجل)`;
      return opt;
    });

    registrantsEventSelect.replaceChildren(defaultOption, ...options);

    if (previousSelection && events.some((ev) => ev._id === previousSelection)) {
      registrantsEventSelect.value = previousSelection;
    }
  }

  function renderEventsTable(events) {
    if (!events.length) {
      eventsTableWrapper.classList.add('hidden');
      noEventsBox.classList.remove('hidden');
      return;
    }

    noEventsBox.classList.add('hidden');
    eventsTableWrapper.classList.remove('hidden');

    const rows = events.map((event) => {
      const tr = document.createElement('tr');

      const titleTd = document.createElement('td');
      titleTd.textContent = event.title;

      const dateTd = document.createElement('td');
      dateTd.textContent = formatArabicDate(event.date);

      const locationTd = document.createElement('td');
      locationTd.textContent = event.location;

      const capacityTd = document.createElement('td');
      capacityTd.textContent = `${event.registrationsCount} / ${event.capacity}`;

      const statusTd = document.createElement('td');
      statusTd.appendChild(getStatusBadge(event));

      const actionsTd = document.createElement('td');
      const actionsWrap = document.createElement('div');
      actionsWrap.className = 'table-actions';

      const viewRegBtn = document.createElement('button');
      viewRegBtn.type = 'button';
      viewRegBtn.className = 'btn btn-secondary btn-sm';
      viewRegBtn.textContent = 'عرض المسجلين';
      viewRegBtn.addEventListener('click', () => {
        registrantsEventSelect.value = event._id;
        loadRegistrations(event._id);
        registrantsSection.scrollIntoView({ behavior: 'smooth' });
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-primary btn-sm';
      editBtn.textContent = 'تعديل';
      editBtn.addEventListener('click', () => startEditEvent(event));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-danger btn-sm';
      deleteBtn.textContent = 'حذف';
      deleteBtn.addEventListener('click', () => deleteEvent(event));

      actionsWrap.append(viewRegBtn, editBtn, deleteBtn);
      actionsTd.appendChild(actionsWrap);

      tr.append(titleTd, dateTd, locationTd, capacityTd, statusTd, actionsTd);
      return tr;
    });

    eventsTableBody.replaceChildren(...rows);
  }

  async function loadAdminEvents() {
    hideAlert(eventsAlert);
    const response = await fetch('/api/admin/events');
    if (response.status === 401) {
      redirectToLogin();
      return;
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'تعذر تحميل الفعاليات');
    }

    allEvents = data;
    renderEventsTable(allEvents);
    renderEventsSelect(allEvents);

    adminLoading.classList.add('hidden');
    adminContent.classList.remove('hidden');
  }

  async function deleteEvent(event) {
    const confirmed = window.confirm(`هل أنت متأكد من حذف فعالية "${event.title}" وجميع تسجيلاتها؟`);
    if (!confirmed) return;

    hideAlert(eventsAlert);
    try {
      const response = await fetch(`/api/admin/events/${encodeURIComponent(event._id)}`, {
        method: 'DELETE'
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'تعذر حذف الفعالية');
      }

      if (editingEventId.value === event._id) {
        resetFormMode();
      }

      if (registrantsEventSelect.value === event._id) {
        registrantsEventSelect.value = '';
        registrantsTableWrapper.classList.add('hidden');
        registrantsEmpty.textContent = 'اختر فعالية من القائمة أو اضغط "عرض المسجلين" من جدول الفعاليات.';
        registrantsEmpty.classList.remove('hidden');
      }

      showAlert(eventsAlert, 'تم حذف الفعالية بنجاح.', 'success');
      await loadAdminEvents();
    } catch (err) {
      showAlert(eventsAlert, err.message || 'حدث خطأ أثناء حذف الفعالية');
    }
  }

  async function loadRegistrations(eventId) {
    hideAlert(registrantsAlert);

    if (!eventId) {
      registrantsTableWrapper.classList.add('hidden');
      registrantsEmpty.textContent = 'اختر فعالية من القائمة أو اضغط "عرض المسجلين" من جدول الفعاليات.';
      registrantsEmpty.classList.remove('hidden');
      return;
    }

    try {
      const response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/registrations`);
      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'تعذر تحميل قائمة المسجلين');
      }

      if (!Array.isArray(data) || data.length === 0) {
        registrantsTableWrapper.classList.add('hidden');
        registrantsEmpty.textContent = 'لا يوجد مسجلون في هذه الفعالية حتى الآن.';
        registrantsEmpty.classList.remove('hidden');
        return;
      }

      const rows = data.map((reg) => {
        const tr = document.createElement('tr');

        const nameTd = document.createElement('td');
        nameTd.textContent = reg.name;

        const emailTd = document.createElement('td');
        emailTd.className = 'ltr-cell';
        emailTd.textContent = reg.email;

        const phoneTd = document.createElement('td');
        phoneTd.className = 'ltr-cell';
        phoneTd.textContent = reg.phone;

        const codeTd = document.createElement('td');
        codeTd.className = 'ltr-cell';
        const codeStrong = document.createElement('strong');
        codeStrong.textContent = reg.registrationCode;
        codeTd.appendChild(codeStrong);

        tr.append(nameTd, emailTd, phoneTd, codeTd);
        return tr;
      });

      registrantsTableBody.replaceChildren(...rows);
      registrantsEmpty.classList.add('hidden');
      registrantsTableWrapper.classList.remove('hidden');
    } catch (err) {
      showAlert(registrantsAlert, err.message || 'حدث خطأ أثناء تحميل المسجلين');
    }
  }

  eventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(eventFormAlert);

    const payload = {
      title: titleInput.value.trim(),
      location: locationInput.value.trim(),
      date: dateInput.value ? new Date(dateInput.value).toISOString() : '',
      capacity: Number(capacityInput.value),
      description: descriptionInput.value.trim()
    };

    if (!payload.title || !payload.location || !payload.date || !payload.description || !payload.capacity) {
      showAlert(eventFormAlert, 'يرجى تعبئة جميع بيانات الفعالية بشكل صحيح.');
      return;
    }

    const isEditing = Boolean(editingEventId.value);
    const url = isEditing
      ? `/api/admin/events/${encodeURIComponent(editingEventId.value)}`
      : '/api/admin/events';
    const method = isEditing ? 'PUT' : 'POST';

    saveEventBtn.disabled = true;
    saveEventBtn.textContent = 'جاري الحفظ...';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'تعذر حفظ الفعالية');
      }

      resetFormMode();
      showAlert(
        eventFormAlert,
        isEditing ? 'تم تحديث الفعالية بنجاح.' : 'تمت إضافة الفعالية بنجاح.',
        'success'
      );
      await loadAdminEvents();
    } catch (err) {
      showAlert(eventFormAlert, err.message || 'حدث خطأ أثناء حفظ الفعالية');
    } finally {
      saveEventBtn.disabled = false;
      saveEventBtn.textContent = editingEventId.value ? 'حفظ التعديلات' : 'إضافة الفعالية';
    }
  });

  cancelEditBtn.addEventListener('click', () => {
    hideAlert(eventFormAlert);
    resetFormMode();
  });

  registrantsEventSelect.addEventListener('change', (e) => {
    loadRegistrations(e.target.value);
  });

  logoutBtn.addEventListener('click', async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      redirectToLogin();
    }
  });

  loadAdminEvents().catch((err) => {
    adminLoading.classList.add('hidden');
    adminContent.classList.remove('hidden');
    showAlert(eventsAlert, err.message || 'تعذر تحميل لوحة التحكم');
  });
});
