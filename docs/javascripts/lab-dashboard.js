(() => {
  const root = document.querySelector('#cj-labs');
  if (!root) return;
  const items = [...root.querySelectorAll('li')];
  const key = 'cj.lab-progress.v1';
  const ui = document.createElement('section');
  ui.innerHTML = `
    <strong role="status"></strong>
    <progress aria-label="Lab completion"></progress>
    <div><input type="search" placeholder="Search labs or topics" aria-label="Search labs or topics">
    <label><input type="checkbox"> Remaining only</label>
    <button type="button">Export checklist</button></div>
    <small>Progress is saved in this browser only.</small>`;
  root.prepend(ui);
  const [search, remaining] = ui.querySelectorAll('input');
  const meter = ui.querySelector('progress');
  const ephemeral = () => {
    ui.querySelector('small').textContent = 'Storage unavailable. Export before leaving.';
  };
  let done = new Set();
  try {
    done = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch { ephemeral(); }
  const labs = items.map(item => {
    const link = item.querySelector('a');
    const id = link.hash;
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = done.has(id);
    box.setAttribute('aria-label', 'Complete ' + link.textContent);
    item.prepend(box);
    box.onchange = () => {
      if (box.checked) done.add(id);
      else done.delete(id);
      try { localStorage.setItem(key, JSON.stringify([...done])); }
      catch { ephemeral(); }
      render();
    };
    return {item, box};
  });
  function render() {
    let visible = 0;
    for (const {item, box} of labs) {
      item.hidden = (remaining.checked && box.checked) ||
        !item.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
      if (!item.hidden) visible++;
    }
    meter.max = labs.length;
    meter.value = labs.filter(l => l.box.checked).length;
    ui.querySelector('strong').textContent =
      meter.value + ' of ' + labs.length + ' complete · ' + visible + ' shown';
  }
  search.oninput = remaining.onchange = render;
  ui.querySelector('button').onclick = () => {
    const rows = labs.map(({item, box}) => (box.checked ? '- [x] ' : '- [ ] ') + item.textContent);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([rows.join('\n')], {type:'text/plain'}));
    link.download = 'lab-checklist.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  render();

  const questions = [
    ['A scanner reports an old service version. What can you conclude?',
      ['A vulnerability is confirmed', 'The version needs verification'], 1,
      'A version string alone cannot establish patch status.'],
    ['What belongs in a public screenshot?',
      ['Redacted evidence with synthetic data', 'A full session token'], 0,
      'Keep enough context to support the finding while protecting secrets.'],
    ['When should a finding be marked fixed?',
      ['When a change is proposed', 'After a successful retest'], 1,
      'Repeat the original check and verify that legitimate use still works.']
  ];
  const quiz = document.querySelector('#cj-quiz');
  questions.forEach(([prompt, choices, correct, explanation]) => {
    const group = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = prompt;
    group.append(legend);
    const result = document.createElement('div');
    result.setAttribute('role', 'status');
    choices.forEach((choice, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice;
      button.onclick = () => {
        result.textContent = (i === correct ? 'Correct. ' : 'Try again. ') + explanation;
      };
      group.append(button);
    });
    group.append(result);
    quiz.append(group);
  });
})();
