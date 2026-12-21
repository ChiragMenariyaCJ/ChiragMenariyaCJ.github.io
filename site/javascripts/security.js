(() => {
  const launch = document.querySelector('.launch');
  const dialog = document.querySelector('dialog');
  const query = dialog.querySelector('input');
  const pages = [...dialog.querySelectorAll('#results a')];
  const filter = () => {
    const terms = query.value.toLowerCase().trim().split(/\s+/);
    pages.forEach(a => {
      a.hidden = !terms.every(term => a.textContent.toLowerCase().includes(term));
    });
    dialog.querySelector('[role=status]').hidden = pages.some(a => !a.hidden);
  };
  launch.hidden = false;
  launch.onclick = () => {
    query.value = '';
    filter();
    dialog.showModal();
    query.focus();
  };
  query.oninput = filter;
  query.onkeydown = event => {
    const first = pages.find(a => !a.hidden);
    if (event.key === 'Enter') first?.click();
    if (event.key === 'ArrowDown') first?.focus();
  };
  document.addEventListener('keydown', event => {
    if (event.target.closest('input, textarea, select, [contenteditable]')) return;
    if (!dialog.open && event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      launch.click();
    }
  });
  dialog.onclick = event => {
    if (event.target.closest('a')) dialog.close();
  };

  const review = document.querySelector('#review');
  if (review) {
    const result = document.createElement('p');
    result.setAttribute('role', 'status');
    result.textContent = 'How would you classify this observation?';
    const decisions = [
      ['Confirmed issue', 'The version alone does not establish patch status. Keep the observation open until the patch history is verified.'],
      ['Needs review', 'Correct. Record the version as evidence and ask the system owner for patch records before assigning impact.'],
      ['Dismiss', 'There is no evidence that the issue has been resolved. Keep a record of what remains unknown.']
    ];
    for (const [label, reason] of decisions) {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.textContent = label;
      choice.setAttribute('aria-pressed', 'false');
      choice.onclick = () => {
        review.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === choice)));
        result.textContent = reason;
      };
      review.append(choice);
    }
    review.append(result);
  }

  document.querySelectorAll('article pre code').forEach(code => {
    const button = document.createElement('button');
    button.className = 'copy-code';
    button.textContent = 'Copy code';
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = 'Copied';
      } catch {
        window.getSelection().selectAllChildren(code);
        button.textContent = 'Selected · copy manually';
      }
      setTimeout(() => { button.textContent = 'Copy code'; }, 2000);
    };
    code.parentElement.before(button);
  });

  const terminal = document.querySelector('.console');
  if (terminal) {
    terminal.hidden = false;
    const input = terminal.querySelector('input');
    const reply = terminal.querySelector('output');
    const commands = new Map([
      ['whoami', 'Chirag Menariya · MSc Cyber Security with Distinction · 2+ years in backend development'],
      ['roles', 'UK cyber security roles: penetration tester, security analyst or security consultant. Open to red, blue and purple teams, plus Node.js backend development.'],
      ['stack', 'Python / FastAPI · Node.js / NestJS · SQL · Docker · Linux · Burp Suite · Nmap'],
      ['help', 'Profile: whoami, roles, stack  /  Open: projects, case, experience, labs, learn, cv  /  Clear: clear']
    ]);
    const links = new Map([['cv', document.querySelector('.cv')]]);
    document.querySelectorAll('.bar nav a').forEach(link => {
      links.set(link.textContent.toLowerCase().split(' ')[0], link);
    });
    const history = [];
    let position = 0;
    function run(value) {
      const command = value.trim().toLowerCase();
      if (!command) return;
      history.push(command);
      position = history.length;
      input.value = '';
      reply.hidden = command === 'clear';
      reply.textContent = '';
      if (reply.hidden) return;
      if (links.has(command)) {
        reply.textContent = 'Opening ' + command + '…';
        links.get(command).click();
        return;
      }
      reply.textContent = commands.get(command) || 'Unknown command. Type help to see available shortcuts.';
    }
    terminal.querySelector('form').onsubmit = e => { e.preventDefault(); run(input.value); };
    terminal.querySelectorAll('.quick button').forEach(b => {
      b.onclick = () => run(b.textContent);
    });
    input.onkeydown = e => {
      if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      position = Math.max(0, Math.min(history.length, position + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[position] || '';
    };
  }

  const canvas = document.querySelector('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {sin, cos, PI, hypot} = Math;
  const tau = 2 * PI;
  // Sample a trefoil centreline and its normal planes once.
  const rings = Array.from({length:210}, (_, i) => {
    const t = tau * i / 210;
    const x = sin(t) + 2*sin(2*t), y = cos(t) - 2*cos(2*t), z = -sin(3*t);
    const dx = cos(t) + 4*cos(2*t), dy = -sin(t) + 4*sin(2*t), dz = -3*cos(3*t);
    const r = hypot(dx,dy), length = hypot(r,dz);
    return Array.from({length:36}, (_, j) => {
      const a = tau*j/36, u = .61*cos(a), v = .61*sin(a)/length;
      return [x + (u*dy+v*dx*dz)/r, y + (-u*dx+v*dy*dz)/r, z-v*r];
    });
  });
  const readout = document.querySelector('#angle');
  function draw(angle, spin = 0) {
    const degrees = Math.round(spin * 180 / Math.PI) % 360;
    const label = 'AZ ' + String(degrees).padStart(3, '0') + '°';
    if (readout.textContent !== label) readout.textContent = label;
    ctx.clearRect(0,0,960,900);
    ctx.save();
    ctx.translate(480,445);
    ctx.strokeStyle = '#5fbfa04a';
    ctx.lineWidth = 1.5;
    for (const radius of [315,407]) {
      ctx.beginPath();
      ctx.arc(0,0,radius,0,tau);
      ctx.stroke();
    }
    for (let i=0;i<120;i++) {
      ctx.rotate(tau/120);
      ctx.fillStyle = i%10 ? '#55968177' : '#b8ffdf';
      ctx.fillRect(0,410,2,i%10 ? 6 : 17);
    }
    ctx.save();
    ctx.rotate(spin);
    ctx.fillStyle = '#85ffde';
    ctx.shadowColor = '#34ffc0';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0,-407,7,0,tau);
    ctx.fill();
    ctx.restore();
    const ca = cos(angle), sa = sin(angle);
    const points = rings.map(ring => ring.map(([x,y,z]) =>
      [x*108, (y*ca-z*sa+.18)*108, y*sa+z*ca]));
    // Painter's order keeps the inner crossings legible.
    const strips = points.map((ring,i) => ({ring,next:points[(i+1)%points.length],z:ring[0][2]}));
    ctx.rotate(-.34 + spin);
    for (const {ring,next,z} of strips.sort((a,b)=>a.z-b.z)) {
      ctx.beginPath();
      for (const [x,y] of ring) ctx.lineTo(x,y);
      ctx.closePath();
      ctx.fillStyle = '#071b19';
      ctx.fill();
      ctx.strokeStyle = 'rgba(95,255,191,' + Math.min(1,.58+.23*z) + ')';
      ctx.stroke();
      ctx.beginPath();
      ring.forEach(([x,y],j) => {
        ctx.moveTo(x,y);
        ctx.lineTo(next[j][0],next[j][1]);
      });
      ctx.strokeStyle = '#64ffc966';
      ctx.stroke();
    }
    ctx.restore();
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.querySelector('#motion');
  let paused = motion.matches;
  let visible = true;
  let elapsed = 0, last = 0, frame = 0, tilt = 0, target = 0;
  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - last < 1000 / 30) return;
    elapsed += Math.min(70, now - last) / 1000;
    last = now;
    tilt += (target - tilt) * .09;
    draw(.34 + .22 * sin(elapsed * .7) + tilt, elapsed * .18);
  }
  function sync() {
    cancelAnimationFrame(frame);
    control.textContent = paused ? '▷ Play' : 'Ⅱ Pause';
    control.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    if (visible && !paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }
  draw(.34);
  control.hidden = false;
  control.onclick = () => { paused = !paused; sync(); };
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  canvas.onpointermove = e => {
    if (e.pointerType === 'mouse') target = (e.offsetX / canvas.clientWidth - .5) * .55;
  };
  canvas.onpointerleave = () => { target = 0; };
  sync();
})();
