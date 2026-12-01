/**
 * Shared frontend helpers for formatting dates, rendering alerts, and safely creating elements.
 */
(function (global) {
  function formatArabicDate(isoDate) {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return 'تاريخ غير محدد';
    return new Intl.DateTimeFormat('ar-EG', {
      dateStyle: 'full',
      timeStyle: 'short'
    }).format(date);
  }

  function showAlert(container, message, type = 'error') {
    if (!container) return;
    container.textContent = message;
    container.className = `alert alert-${type}`;
    container.classList.remove('hidden');
  }

  function hideAlert(container) {
    if (!container) return;
    container.textContent = '';
    container.classList.add('hidden');
  }

  function createMetaItem(label, value) {
    const li = document.createElement('li');
    li.className = 'meta-item';

    const labelSpan = document.createElement('span');
    labelSpan.className = 'meta-label';
    labelSpan.textContent = `${label}:`;

    const valueSpan = document.createElement('span');
    valueSpan.textContent = value;

    li.append(labelSpan, valueSpan);
    return li;
  }

  global.HaderUtils = {
    formatArabicDate,
    showAlert,
    hideAlert,
    createMetaItem
  };
})(window);
