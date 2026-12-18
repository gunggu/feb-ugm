(function () {
  'use strict';

  const DATA = window.FEB_UGM_DATA;
  if (!DATA) return;

  const state = {
    profile: 'feb',
    lang: 'id',
    headerDark: false,
    level: 'all',
    campus: 'all',
    progLang: 'all',
    wave: 4,
    evtCat: 'all',
    compareIds: [],
  };

  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function resetFilters() {
    state.level='all'; state.campus='all'; state.progLang='all';
    $$('[data-filter-group] .feb-pill').forEach(b=>b.classList.toggle('is-active',b.dataset.val==='all'));
  }
  function syncPressed() {
    $$('[data-switch-profile].feb-ribbon-pill, [data-lang-btn], .feb-pill, .feb-wave-tab, .feb-arch-tab').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('is-active'))));
  }
  function applyProfile() {
    const p = DATA.profiles[state.profile] || DATA.profiles.feb;
    const isId = state.lang === 'id';

    $('#feb-root').setAttribute('data-profile', p.id);
    $('#prodi-switcher').value = p.id;
    $('#topbar-prodi-label').textContent = isId ? p.topbar_id : p.topbar_en;
    $('#brand-title').textContent = isId ? p.brand_title_id : p.brand_title_en;
    $('#brand-sub').textContent = isId ? p.brand_sub_id : p.brand_sub_en;
    $('#brand-pipe').hidden = !p.show_pipe;

    $('#hero-badge').textContent = isId ? p.badge_id : p.badge_en;
    $('#hero-eyebrow').textContent = isId ? p.eyebrow_id : p.eyebrow_en;
    $('#hero-title').textContent = isId ? p.title_id : p.title_en;
    $('#hero-subtitle').textContent = isId ? p.sub_id : p.sub_en;
    $('#hero-cta-primary').textContent = isId ? p.cta_id : p.cta_en;

    // Ribbon active pill
    $$('#prodi-ribbon .feb-ribbon-pill').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-switch-profile') === p.id);
    });

    // Hero metrics
    $('#hero-metrics').innerHTML = p.metrics
      .map(
        (m) => `
      <div class="feb-metric-item">
        <span class="feb-metric-num">${esc(m.num)}</span>
        <span class="feb-metric-lbl">${esc(isId ? m.lbl_id : m.lbl_en)}</span>
      </div>`
      )
      .join('');

    // Bento stats
    $('#bento-grid').innerHTML = p.bento
      .map(
        (b) => `
      <article class="feb-stat-card ${b.featured ? 'is-featured' : ''}">
        <span class="feb-stat-kicker">${esc(b.kicker)}</span>
        <div class="feb-stat-val">${esc(b.val)}</div>
        <p class="feb-stat-lbl">${esc(isId ? b.lbl_id : b.lbl_en)}</p>
      </article>`
      )
      .join('');

    // Update Comparator heading context
    if (p.id === 'feb') {
      $('#comp-eyebrow').textContent = isId ? 'Pencari & Pembanding Program Studi' : 'Cross-Level Program Finder';
      $('#comp-heading').textContent = isId ? 'Temukan Jenjang & Jalur Studi FEB UGM yang Tepat' : 'Find Your Ideal FEB UGM Degree & Track';
    } else {
      $('#comp-eyebrow').textContent = isId ? 'Kurikulum & Jalur Studi' : 'Program Tracks & Curriculum';
      $('#comp-heading').textContent = (isId ? 'Pilihan Program di ' : 'Available Tracks in ') + (isId ? p.topbar_id : p.topbar_en);
    }

    renderPrograms(); syncPressed();
  }

  function applyLang() {
    const dict = DATA.i18n[state.lang] || DATA.i18n.id;
    $('#feb-root').setAttribute('data-lang', state.lang); document.documentElement.lang=state.lang;
    $$('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    $$('[data-lang-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-lang-btn') === state.lang);
    });
    applyProfile();
    renderDepartments();
    renderWave();
    renderEvents();
    renderCompareDock(); syncPressed();
  }

  function renderPrograms() {
    const isId = state.lang === 'id';
    const filtered = window.FEB_UGM_LOGIC.filterPrograms(DATA.programs,{profile:state.profile,level:state.level,campus:state.campus,lang:state.progLang});

    const grid = $('#program-grid');
    if (!filtered.length) {
      grid.innerHTML = `<div class="feb-empty">${
        isId
          ? 'Tidak ada program yang cocok dengan kombinasi filter ini pada profil aktif. Coba pilih filter "Semua" atau beralih ke "Portal FEB UGM".'
          : 'No programs match this filter combination in the active profile. Try resetting filters to "All" or switching to "Portal FEB UGM".'
      }</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((prog) => {
        const isSel = state.compareIds.includes(prog.id);
        return `
        <article class="feb-prog-card ${isSel ? 'is-selected' : ''}">
          <div>
            <div class="feb-prog-top">
              <span class="feb-prog-code">${esc(prog.code)}</span>
              <span class="feb-prog-badge">${esc(isId ? prog.badge_id : prog.badge_en)}</span>
            </div>
            <h3 class="feb-prog-title">${esc(isId ? prog.title_id : prog.title_en)}</h3>
            <p class="feb-prog-desc">${esc(isId ? prog.desc_id : prog.desc_en)}</p>
            <ul class="feb-specs">
              <li><span class="feb-spec-k">${isId ? 'Kampus' : 'Campus'}</span><span class="feb-spec-v">${esc(prog.campus_label)}</span></li>
              <li><span class="feb-spec-k">${isId ? 'Bahasa' : 'Language'}</span><span class="feb-spec-v">${esc(isId ? prog.lang_label_id : prog.lang_label_en)}</span></li>
              <li><span class="feb-spec-k">${isId ? 'Durasi' : 'Duration'}</span><span class="feb-spec-v">${esc(isId ? prog.duration_id : prog.duration_en)}</span></li>
              <li><span class="feb-spec-k">${isId ? 'Estimasi UKT' : 'Est. Tuition'}</span><span class="feb-spec-v">${esc(prog.tuition)}</span></li>
            </ul>
          </div>
          <div class="feb-prog-actions">
            <button type="button" class="feb-btn feb-btn-outline-ink feb-btn-sm" data-open-curr="${esc(prog.id)}">${isId ? 'Kurikulum & UKT' : 'Curriculum & Fees'}</button>
            <button type="button" class="feb-btn ${isSel ? 'feb-btn-charcoal' : 'feb-btn-orange'} feb-btn-sm" data-toggle-compare="${esc(prog.id)}">${
              isSel ? (isId ? 'Dipilih ✓' : 'Selected ✓') : (isId ? '+ Bandingkan' : '+ Compare')
            }</button>
          </div>
        </article>`;
      })
      .join('');
  }

  function renderDepartments() {
    const isId = state.lang === 'id';
    $('#dept-grid').innerHTML = DATA.departments
      .map(
        (d) => `
      <article class="feb-dept-card">
        <span class="feb-dept-kicker">${esc(isId ? d.kicker_id : d.kicker_en)}</span>
        <h3 class="feb-dept-title">${esc(isId ? d.title_id : d.title_en)}</h3>
        <p class="feb-dept-desc">${esc(isId ? d.desc_id : d.desc_en)}</p>
        <div class="feb-tag-list">
          ${d.tags.map((tg) => `<span class="feb-tag">${esc(tg)}</span>`).join('')}
        </div>
      </article>`
      )
      .join('');
  }

  function renderWave() {
    const isId = state.lang === 'id';
    const w = DATA.waves[state.wave] || DATA.waves[4];
    $$('#wave-tabs .feb-wave-tab').forEach((btn) => {
      const n = Number(btn.getAttribute('data-wave'));
      btn.classList.toggle('is-active', n === state.wave);
      btn.textContent = (isId ? 'Gelombang ' : 'Wave ') + n;
    });

    $('#wave-card').innerHTML = `
      <span class="feb-wave-status ${w.open ? 'is-open' : 'is-closed'}">${esc(isId ? w.status_id : w.status_en)}</span>
      <div class="feb-milestones">
        <div class="feb-milestone"><span class="feb-milestone-lbl">${isId ? 'Pendaftaran Online' : 'Online Registration'}</span><span class="feb-milestone-val">${esc(w.reg)}</span></div>
        <div class="feb-milestone"><span class="feb-milestone-lbl">${isId ? 'Seleksi & Wawancara' : 'Selection & Interview'}</span><span class="feb-milestone-val">${esc(w.test)}</span></div>
        <div class="feb-milestone"><span class="feb-milestone-lbl">${isId ? 'Pengumuman' : 'Decision'}</span><span class="feb-milestone-val">${esc(w.res)}</span></div>
      </div>
      <p class="feb-wave-note">${esc(isId ? w.note_id : w.note_en)}</p>
    `;
  }

  function renderEvents() {
    const isId = state.lang === 'id';
    const list = DATA.events.filter((ev) => state.evtCat === 'all' || ev.cat === state.evtCat);
    $('#events-grid').innerHTML = list
      .map(
        (ev) => `
      <article class="feb-evt-card">
        <div class="feb-evt-date">
          <span class="feb-evt-day">${esc(ev.day)}</span>
          <span class="feb-evt-month">${esc(ev.month)}</span>
        </div>
        <div>
          <span class="feb-evt-cat">${esc(isId ? ev.cat_id : ev.cat_en)}</span>
          <h3 class="feb-evt-title">${esc(isId ? ev.title_id : ev.title_en)}</h3>
          <div class="feb-evt-meta">${esc(ev.time)} · ${esc(ev.loc)}</div>
          <p class="feb-evt-desc">${esc(isId ? ev.desc_id : ev.desc_en)}</p>
          <button type="button" class="feb-btn feb-btn-outline-ink feb-btn-sm" data-open-rsvp="${esc(isId ? ev.title_id : ev.title_en)}">${isId ? 'Daftar Hadir' : 'Reserve Seat'}</button>
        </div>
      </article>`
      )
      .join('');
  }

  function renderCompareDock() {
    const isId = state.lang === 'id';
    const dock = $('#compare-dock');
    if (!state.compareIds.length) {
      dock.hidden = true;
      return;
    }
    dock.hidden = false;
    $('#dock-chips').innerHTML = state.compareIds
      .map((id) => {
        const prog = DATA.programs.find((x) => x.id === id);
        if (!prog) return '';
        return `<span class="feb-dock-chip">${esc(isId ? prog.title_id : prog.title_en)} <button type="button" data-toggle-compare="${esc(id)}" aria-label="Hapus">&times;</button></span>`;
      })
      .join('');
  }

  let modalOrigin=null;
  function openModal(name) {
    const previous=$('[data-modal]:not([hidden])');
    if(!previous)modalOrigin=document.activeElement;
    $$('[data-modal]').forEach(m=>m.hidden=m.dataset.modal!==name);
    const active=$('[data-modal]:not([hidden])');
    if(active){document.body.style.overflow='hidden';active.querySelector('[data-close-modal]').focus();}
  }
  function closeModals() {
    const active=$('[data-modal]:not([hidden])');
    if(!active)return;
    $$('[data-modal]').forEach(m=>m.hidden=true);
    document.body.style.overflow='';
    if(modalOrigin?.isConnected)modalOrigin.focus();modalOrigin=null;
  }

  function openCurriculum(id) {
    const isId = state.lang === 'id';
    const prog = DATA.programs.find((x) => x.id === id);
    if (!prog) return;
    $('#curriculum-body').innerHTML = `
      <p class="feb-eyebrow-burnt">${esc(prog.code)} · ${esc(prog.campus_label)}</p>
      <h3 class="feb-modal-title">${esc(isId ? prog.title_id : prog.title_en)}</h3>
      <p class="feb-modal-sub">${esc(isId ? prog.desc_id : prog.desc_en)}</p>
      <ul class="feb-specs">
        <li><span class="feb-spec-k">${isId ? 'Durasi' : 'Duration'}</span><span class="feb-spec-v">${esc(isId ? prog.duration_id : prog.duration_en)}</span></li>
        <li><span class="feb-spec-k">${isId ? 'Bahasa Pengantar' : 'Language'}</span><span class="feb-spec-v">${esc(isId ? prog.lang_label_id : prog.lang_label_en)}</span></li>
        <li><span class="feb-spec-k">${isId ? 'Estimasi UKT' : 'Est. Tuition'}</span><span class="feb-spec-v">${esc(prog.tuition)}</span></li>
      </ul>
      <div class="feb-curr-cols">
        <div>
          <strong>${isId ? 'Mata Kuliah & Pilar Inti' : 'Core Courses & Pillars'}</strong>
          <ul class="feb-curr-list">${prog.core.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        </div>
        <div>
          <strong>${isId ? 'Konsentrasi / Jalur' : 'Concentrations / Tracks'}</strong>
          <ul class="feb-curr-list">${prog.concentrations.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        </div>
      </div>
      <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;">
        <a href="https://um.ugm.ac.id" target="_blank" rel="noopener noreferrer" class="feb-btn feb-btn-orange">${isId ? 'Daftar via UM UGM' : 'Apply via UM UGM'}</a>
        <button type="button" class="feb-btn feb-btn-outline-ink" data-open-modal="brochure">${isId ? 'Simulasi Brosur' : 'Brochure Demo'}</button>
      </div>
    `;
    openModal('curriculum');
  }

  function openCompare() {
    const isId = state.lang === 'id';
    const items = state.compareIds.map((id) => DATA.programs.find((x) => x.id === id)).filter(Boolean);
    if (!items.length) return;
    const rows = [
      { k: isId ? 'Kode' : 'Code', fn: (p) => p.code },
      { k: isId ? 'Kampus' : 'Campus', fn: (p) => p.campus_label },
      { k: isId ? 'Bahasa' : 'Language', fn: (p) => (isId ? p.lang_label_id : p.lang_label_en) },
      { k: isId ? 'Durasi' : 'Duration', fn: (p) => (isId ? p.duration_id : p.duration_en) },
      { k: isId ? 'Estimasi UKT' : 'Est. Tuition', fn: (p) => p.tuition },
      { k: isId ? 'Konsentrasi' : 'Tracks', fn: (p) => p.concentrations.join(', ') },
    ];
    $('#compare-body').innerHTML = `
      <table class="feb-compare-table">
        <thead>
          <tr>
            <th>${isId ? 'Aspek' : 'Attribute'}</th>
            ${items.map((p) => `<th>${esc(isId ? p.title_id : p.title_en)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map((r) => `<tr><th>${esc(r.k)}</th>${items.map((p) => `<td>${esc(r.fn(p))}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    `;
    openModal('compare');
  }

  // Event listeners
  $('#prodi-switcher').addEventListener('change', (e) => {
    state.profile = e.target.value;
    resetFilters();
    applyProfile();
  });

  document.addEventListener('click', (e) => {
    const profTrigger = e.target.closest('[data-switch-profile]');
    if (profTrigger) {
      state.profile = profTrigger.getAttribute('data-switch-profile');
      resetFilters();
      applyProfile();
      return;
    }

    const langBtn = e.target.closest('[data-lang-btn]');
    if (langBtn) {
      state.lang = langBtn.getAttribute('data-lang-btn');
      applyLang();
      return;
    }

    if (e.target.closest('#btn-header-theme')) {
      state.headerDark = !state.headerDark; $('#btn-header-theme').setAttribute('aria-pressed',String(state.headerDark));
      const hdr = $('.feb-header');
      hdr.classList.toggle('is-dark', state.headerDark);
      hdr.classList.toggle('is-light', !state.headerDark);
      const bBtn = $('.feb-btn-brochure-hdr');
      if (bBtn) {
        bBtn.classList.toggle('feb-btn-ghost-dark', state.headerDark);
        bBtn.classList.toggle('feb-btn-outline-ink', !state.headerDark);
      }
      $('#header-theme-label').textContent = state.headerDark ? 'Exec Dark' : 'FEB Light';
      return;
    }

    const wpMapBtn = e.target.closest('#btn-wp-map');
    if (wpMapBtn) {
      const act = wpMapBtn.classList.toggle('is-active');
      wpMapBtn.setAttribute('aria-pressed', act ? 'true' : 'false');
      $('#feb-root').classList.toggle('is-wp-map', act);
      return;
    }

    const campusTab = e.target.closest('[data-campus-art]');
    if (campusTab) {
      const target = campusTab.getAttribute('data-campus-art');
      $$('[data-campus-art]').forEach((b) => b.classList.toggle('is-active', b === campusTab));
      $$('[data-art-panel]').forEach((panel) => panel.classList.toggle('is-active', panel.getAttribute('data-art-panel') === target));
      syncPressed();
      if (target === 'jakarta') {
        $('#arch-addr').textContent = 'Jl. Dr. Saharjo No. 83, Tebet, Jakarta Selatan';
        $('#arch-tags').textContent = 'EMBA · IEMBA · SEMBA · Executive Education';
      } else {
        $('#arch-addr').textContent = 'Jl. Sosio Humaniora No. 1 & Jl. Teknika Utara, Bulaksumur';
        $('#arch-tags').textContent = 'S1 · IUP · PPAk · MBA · MAKSI · MEP · MD';
      }
      return;
    }

    const fPill = e.target.closest('[data-filter-group] .feb-pill');
    if (fPill) {
      const grp = fPill.closest('[data-filter-group]');
      const gName = grp.getAttribute('data-filter-group');
      const val = fPill.getAttribute('data-val');
      grp.querySelectorAll('.feb-pill').forEach((p) => p.classList.toggle('is-active', p === fPill));
      if (gName === 'level') state.level = val;
      if (gName === 'campus') state.campus = val;
      if (gName === 'lang') state.progLang = val;
      renderPrograms(); syncPressed();
      return;
    }

    const currBtn = e.target.closest('[data-open-curr]');
    if (currBtn) {
      openCurriculum(currBtn.getAttribute('data-open-curr'));
      return;
    }

    const compBtn = e.target.closest('[data-toggle-compare]');
    if (compBtn) {
      const id = compBtn.getAttribute('data-toggle-compare');
      state.compareIds = window.FEB_UGM_LOGIC.toggleCompare(state.compareIds,id);
      renderPrograms();
      renderCompareDock();
      const replacement=$$('[data-toggle-compare]').find(b=>b.dataset.toggleCompare===id);
      replacement?.focus({preventScroll:true});
      return;
    }

    if (e.target.closest('#btn-clear-compare')) {
      state.compareIds = [];
      renderPrograms();
      renderCompareDock();
      return;
    }

    if (e.target.closest('#btn-open-compare')) {
      openCompare();
      return;
    }

    const wBtn = e.target.closest('#wave-tabs .feb-wave-tab');
    if (wBtn) {
      state.wave = Number(wBtn.getAttribute('data-wave'));
      renderWave(); syncPressed();
      return;
    }

    const ePill = e.target.closest('#event-filter-pills .feb-pill');
    if (ePill) {
      state.evtCat = ePill.getAttribute('data-evt-cat');
      $$('#event-filter-pills .feb-pill').forEach((p) => p.classList.toggle('is-active', p === ePill));
      renderEvents(); syncPressed();
      return;
    }

    const rsvpBtn = e.target.closest('[data-open-rsvp]');
    if (rsvpBtn) {
      $('#rsvp-event-title').textContent = rsvpBtn.getAttribute('data-open-rsvp');
      $('#rsvp-status').textContent = '';
      openModal('rsvp');
      return;
    }

    const mTrig = e.target.closest('[data-open-modal]');
    if (mTrig) {
      if (mTrig.getAttribute('data-open-modal') === 'brochure') $('#brochure-status').textContent = '';
      openModal(mTrig.getAttribute('data-open-modal'));
      return;
    }

    if (e.target.closest('[data-close-modal]') || e.target.matches('.feb-modal-backdrop')) {
      closeModals();
    }
  });

  document.addEventListener('keydown', (e) => {
    const active=$('[data-modal]:not([hidden])');
    if(e.key==='Escape'&&active)closeModals();
    if(e.key==='Tab'&&active){
      const stops=Array.from(active.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]')).filter(x=>x.getClientRects().length);
      if(stops.length&&e.shiftKey&&document.activeElement===stops[0]){e.preventDefault();stops.at(-1).focus();}
      else if(stops.length&&!e.shiftKey&&document.activeElement===stops.at(-1)){e.preventDefault();stops[0].focus();}
    }
  });

  $('#form-brochure').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    $('#brochure-status').textContent =
      state.lang === 'id'
        ? 'Simulasi berhasil. Tidak ada email atau data yang dikirim. Informasi resmi tersedia pada feb.ugm.ac.id.'
        : 'Demo successful. No email or data was sent. Visit feb.ugm.ac.id for official information.';
  });

  $('#form-rsvp').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    $('#rsvp-status').textContent =
      state.lang === 'id'
        ? 'Simulasi RSVP berhasil. Tidak ada reservasi atau email aktual.'
        : 'RSVP demo successful. No actual reservation or email was made.';
  });

  // Boot
  applyLang(); syncPressed();
})();
