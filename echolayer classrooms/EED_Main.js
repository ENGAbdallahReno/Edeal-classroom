if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    theme: {
      extend: {
        fontFamily: {
          sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        }
      }
    }
  };
}

(function () {
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  const modal = document.getElementById('walkthrough-modal');
  const openModalBtn = document.getElementById('open-walkthrough-btn');
  const closeModalBtn = document.getElementById('close-walkthrough-btn');
  const modalTryBtn = document.getElementById('modal-try-demo-btn');

  const toggleModal = (show) => {
    if (!modal) return;
    modal.classList.toggle('hidden', !show);
    modal.classList.toggle('flex', show);
  };

  if (openModalBtn) openModalBtn.addEventListener('click', () => toggleModal(true));
  if (closeModalBtn) closeModalBtn.addEventListener('click', () => toggleModal(false));
  if (modalTryBtn) {
    modalTryBtn.addEventListener('click', () => {
      window.location.href = 'demo.html';
    });
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) toggleModal(false);
    });
  }

  const channels = [
    { id: 'peer-1', name: 'Study Group A', initials: 'SA', color: 'bg-azure-100 text-azure-600', level: 65, interested: true },
    { id: 'peer-2', name: 'Lab Partner', initials: 'LP', color: 'bg-tealwave-100 text-tealwave-600', level: 55, interested: true },
    { id: 'peer-3', name: 'General Room', initials: 'GR', color: 'bg-slate-200 text-slate-600', level: 15, interested: false },
  ];

  let teacherSpeaking = false;
  let teacherGain = 100;

  const container = document.getElementById('student-channels-container');
  const outputBars = document.getElementById('output-bars');
  const clarityScore = document.getElementById('clarity-score');
  const teacherGainSlider = document.getElementById('teacher-gain-slider');
  const teacherGainVal = document.getElementById('teacher-gain-val');
  const teacherSpeakBtn = document.getElementById('toggle-teacher-speaking');
  const teacherSpeakLabel = document.getElementById('teacher-speak-label');
  const duckingBadge = document.getElementById('ducking-badge');
  const spotlightState = document.getElementById('spotlight-state');

  function renderChannels() {
    if (!container) return;
    container.innerHTML = channels.map((ch) => {
      const effectiveLevel = teacherSpeaking ? Math.round(ch.level * 0.4) : ch.level;
      const barHtml = [0.6, 0.9, 0.5, 1, 0.7, 0.4, 0.8].map((h, idx) => {
        const dur = (0.8 + idx * 0.12).toFixed(2);
        const delay = (idx * 0.08).toFixed(2);
        const barColor = ch.interested ? 'bg-tealwave-500' : 'bg-slate-400';
        return `<span class="wave-bar w-1 rounded-full ${barColor}" style="height:${Math.round(h * 18)}px;--dur:${dur}s;--delay:${delay}s;"></span>`;
      }).join('');

      return `
        <div class="rounded-xl border ${ch.interested ? 'border-slate-200 bg-white' : 'border-slate-200/70 bg-slate-50/80 opacity-80'} p-2.5 shadow-sm transition">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${ch.color} text-[11px] font-bold">
                ${ch.initials}
              </div>
              <div class="min-w-0">
                <div class="text-xs font-semibold text-slate-800 truncate">${ch.name}</div>
                <div class="text-[10px] text-slate-500">${ch.interested ? 'Priority: ' + effectiveLevel + '%' : 'Attenuated: ' + effectiveLevel + '%'}</div>
              </div>
            </div>
            <button type="button" data-toggle-id="${ch.id}" class="rounded-md px-2 py-1 text-[10px] font-semibold transition ${ch.interested ? 'bg-tealwave-50 text-tealwave-600 hover:bg-tealwave-100' : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'}">
              ${ch.interested ? 'Following' : 'Muted'}
            </button>
          </div>
          <div class="mt-2 flex items-center gap-2">
            <div class="flex items-center gap-0.5 h-5 ${ch.interested && effectiveLevel > 0 ? '' : 'wave-paused'}">
              ${barHtml}
            </div>
            <input type="range" min="0" max="90" value="${ch.level}" data-slider-id="${ch.id}" class="mixer-slider w-full" aria-label="Volume for ${ch.name}" />
          </div>
        </div>
      `;
    }).join('');
  }

  function renderOutput() {
    if (!outputBars || !clarityScore) return;
    const avgNoise = channels.reduce((acc, c) => acc + (c.interested ? c.level * 0.2 : c.level * 0.6), 0) / channels.length;
    const score = Math.min(99, Math.max(76, Math.round(teacherGain - (teacherSpeaking ? avgNoise * 0.1 : avgNoise * 0.25))));
    clarityScore.textContent = score + '%';

    const heights = [45, 78, 95, 65, 88, 52, 70];
    outputBars.innerHTML = heights.map((h, i) => {
      const scaled = Math.round((h * score) / 100);
      const color = i === 2 || i === 4 ? 'bg-amberprio-500' : 'bg-azure-500';
      return `<div class="wave-bar w-2 rounded-full ${color}" style="height:${scaled}%;--dur:${0.9 + i * 0.1}s;--delay:${i * 0.07}s;"></div>`;
    }).join('');
  }

  if (container) {
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toggle-id]');
      if (!btn) return;
      const ch = channels.find((c) => c.id === btn.getAttribute('data-toggle-id'));
      if (!ch) return;
      ch.interested = !ch.interested;
      ch.level = ch.interested ? 60 : 10;
      renderChannels();
      renderOutput();
    });

    container.addEventListener('input', (e) => {
      const slider = e.target.closest('[data-slider-id]');
      if (!slider) return;
      const ch = channels.find((c) => c.id === slider.getAttribute('data-slider-id'));
      if (!ch) return;
      ch.level = Number(slider.value);
      ch.interested = ch.level > 20;
      renderChannels();
      renderOutput();
    });
  }

  if (teacherGainSlider && teacherGainVal) {
    teacherGainSlider.addEventListener('input', () => {
      teacherGain = Number(teacherGainSlider.value);
      teacherGainVal.textContent = teacherGain + '%';
      renderOutput();
    });
  }

  if (teacherSpeakBtn && teacherSpeakLabel && duckingBadge && spotlightState) {
    teacherSpeakBtn.addEventListener('click', () => {
      teacherSpeaking = !teacherSpeaking;
      teacherSpeakLabel.textContent = teacherSpeaking ? 'Teacher Speaking (Auto-Ducking On)' : 'Simulate Teacher Speaking';
      spotlightState.textContent = teacherSpeaking ? 'Boosted' : 'Active';
      duckingBadge.classList.toggle('hidden', !teacherSpeaking);
      duckingBadge.classList.toggle('sm:inline-flex', teacherSpeaking);
      renderChannels();
      renderOutput();
    });
  }

  renderChannels();
  renderOutput();
})();