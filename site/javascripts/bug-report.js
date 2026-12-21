(() => {
  'use strict';

  const form = document.querySelector('[data-bug-report]');
  if (!form) return;

  const message = form.elements.namedItem('message');
  const screenshot = form.elements.namedItem('attachment');
  const maxSize = 8_000_000;
  const imageTypes = new Set(['image/png', 'image/jpeg']);

  function validateScreenshot() {
    const file = screenshot.files[0];
    let error = '';

    if (file) {
      const isImage = file.type ? imageTypes.has(file.type) : /\.(png|jpe?g)$/i.test(file.name);
      if (!isImage) {
        error = 'Choose a PNG or JPEG screenshot.';
      } else if (file.size === 0) {
        error = 'This file is empty. Choose another screenshot.';
      } else if (file.size > maxSize) {
        error = 'Choose a screenshot that is 8 MB or smaller.';
      }
    }

    screenshot.setCustomValidity(error);
  }

  message.addEventListener('input', () => message.setCustomValidity(''));

  screenshot.addEventListener('change', () => {
    validateScreenshot();
    if (screenshot.validationMessage) screenshot.reportValidity();
  });

  const button = form.querySelector('[type=submit]');
  const status = form.querySelector('[data-result]');
  if (!status || !form.dataset.endpoint) return;
  const email = form.elements.namedItem('email');
  const reporter = form.elements.namedItem('reporter');
  if (!email || !reporter) return;
  button.disabled = false;
  let id;
  form.addEventListener('input', () => { id = null; status.textContent = ''; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    message.setCustomValidity(message.value.trim() ? '' : 'Tell me what happened.');
    validateScreenshot();
    if (!form.reportValidity()) return;
    button.disabled = email.readOnly = reporter.readOnly = message.readOnly = screenshot.disabled = true;
    status.textContent = 'Sending report…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      id ||= crypto.randomUUID().replaceAll('-', '');
      const file = screenshot.files[0];
      const image = file ? await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(file);
      }) : '';
      const response = await fetch(form.dataset.endpoint, {
        method: 'POST', credentials: 'omit', signal: controller.signal,
        body: JSON.stringify({id, email: email.value.trim(), name: reporter.value.trim(),
          text: message.value.trim(),
          // Include contact details in messages for the original Apps Script deployment.
          message: ['Email: ' + email.value.trim(), 'Name: ' + (reporter.value.trim() || 'Not supplied'), '', message.value.trim()].join('\n'), image, website: form.elements.website.value})
      });
      if (!response.ok) throw Error();
      const {status: result} = await response.json();
      if (result === 'sent') {
        form.reset();
        id = null;
        status.textContent = 'Report sent. Thank you!';
      } else if (result === 'invalid') {
        status.textContent = 'Check your message and screenshot or use the email link above.';
      } else throw Error();
    } catch {
      status.textContent = 'Could not confirm delivery. Your message is still here. Try again later or email Chirag directly.';
    } finally {
      clearTimeout(timer);
      button.disabled = email.readOnly = reporter.readOnly = message.readOnly = screenshot.disabled = false;
    }
  });
})();
