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

  form.addEventListener('submit', (event) => {
    message.setCustomValidity(message.value.trim() ? '' : 'Tell me what happened.');
    validateScreenshot();
    if (!form.reportValidity()) event.preventDefault();
  });
})();
