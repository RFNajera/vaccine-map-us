/* ============================================================
   VACCINE QUEST — app logic
   Renders the 8-bit tile grid, hover tooltips, and click modal.
   ============================================================ */
(function () {
  'use strict';

  var DATA = {};
  var modalOpen = false;      // true while the pop-up window is showing
  var suppressUntil = 0;      // timestamp; ignore tile taps until this time
  var mapEl = document.getElementById('map');
  var tooltip = document.getElementById('tooltip');
  var ttName = document.getElementById('tt-name');
  var ttLink = document.getElementById('tt-link');
  var overlay = document.getElementById('overlay');
  var winCode = document.getElementById('win-code');
  var winTitle = document.getElementById('win-title');
  var winBody = document.getElementById('win-body');
  var winClose = document.getElementById('win-close');
  var lastFocused = null;

  // ---- Load data ----
  fetch('data/vaccine_data.json')
    .then(function (r) { if (!r.ok) throw new Error('load fail'); return r.json(); })
    .then(function (json) { DATA = json; render(); })
    .catch(function () {
      mapEl.innerHTML =
        '<p style="grid-column:1/-1;color:#ff3864;font-size:20px;text-align:center;">' +
        'Could not load vaccine data. Please refresh.</p>';
    });

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Render the tile grid ----
  function render() {
    var layout = window.GRID_LAYOUT;
    var frag = document.createDocumentFragment();
    var count = 0;

    Object.keys(layout).forEach(function (code) {
      var pos = layout[code];
      var d = DATA[code];
      if (!d) return;
      count++;

      var tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile cat-' + (d.exemptionCategory || 'medical_only');
      if (window.TERRITORY_CODES.indexOf(code) !== -1) tile.classList.add('territory');
      tile.style.gridRow = (pos[0] + 1);
      tile.style.gridColumn = (pos[1] + 1);
      tile.textContent = code;
      tile.setAttribute('data-code', code);
      tile.setAttribute('aria-label',
        d.name + '. Exemptions: ' + exemptionSummary(d) + '. Press Enter for vaccine rules.');

      // Hover / focus -> tooltip
      tile.addEventListener('mouseenter', function (e) { showTooltip(code, e); });
      tile.addEventListener('mousemove', positionTooltip);
      tile.addEventListener('mouseleave', hideTooltip);
      tile.addEventListener('focus', function () { showTooltipAtTile(code, tile); });
      tile.addEventListener('blur', hideTooltip);

      // Activate -> modal.
      // Guard against (a) taps while the modal is open and (b) ghost taps that
      // fire right after the modal closes. Both caused the wrong state to open
      // on mobile when a tap leaked through to the tile behind the overlay.
      tile.addEventListener('click', function (ev) {
        if (modalOpen || Date.now() < suppressUntil) {
          ev.preventDefault();
          ev.stopPropagation();
          return;
        }
        openWindow(code);
      });

      frag.appendChild(tile);
    });

    mapEl.innerHTML = '';
    mapEl.appendChild(frag);
    document.getElementById('score').textContent = count;
  }

  function exemptionSummary(d) {
    var e = d.exemptions || {};
    var parts = [];
    if (e.medical) parts.push('medical');
    if (e.religious) parts.push('religious');
    if (e.philosophical) parts.push('philosophical');
    return parts.length ? parts.join(', ') : 'none listed';
  }

  // ---- Tooltip ----
  function showTooltip(code, e) {
    var d = DATA[code];
    if (!d) return;
    ttName.textContent = d.name;
    ttLink.href = d.healthDeptUrl || '#';
    tooltip.hidden = false;
    if (e) positionTooltip(e);
  }
  function showTooltipAtTile(code, tile) {
    var d = DATA[code];
    if (!d) return;
    ttName.textContent = d.name;
    ttLink.href = d.healthDeptUrl || '#';
    tooltip.hidden = false;
    var r = tile.getBoundingClientRect();
    placeTooltip(r.left + r.width / 2, r.top);
  }
  function positionTooltip(e) { placeTooltip(e.clientX, e.clientY); }
  function placeTooltip(x, y) {
    var pad = 14;
    var tw = tooltip.offsetWidth || 220;
    var th = tooltip.offsetHeight || 70;
    var left = x + pad;
    var top = y + pad;
    if (left + tw > window.innerWidth - 8) left = x - tw - pad;
    if (top + th > window.innerHeight - 8) top = y - th - pad;
    tooltip.style.left = Math.max(8, left) + 'px';
    tooltip.style.top = Math.max(8, top) + 'px';
  }
  function hideTooltip() { tooltip.hidden = true; }

  // ---- Modal window ----
  function openWindow(code) {
    var d = DATA[code];
    if (!d) return;
    hideTooltip();
    lastFocused = document.activeElement;

    // highlight selected tile
    var prev = mapEl.querySelector('.tile.selected');
    if (prev) prev.classList.remove('selected');
    var cur = mapEl.querySelector('.tile[data-code="' + code + '"]');
    if (cur) cur.classList.add('selected');

    winCode.textContent = code;
    winTitle.textContent = d.name;

    var e = d.exemptions || {};
    var required = (d.requiredVaccines && d.requiredVaccines.length > 0);

    var html = '';

    // Summary
    html += '<div class="win-section">';
    html += '<div class="win-h">► SCHOOL REQUIREMENT</div>';
    html += '<span class="req-badge">' +
      (required ? 'VACCINES REQUIRED FOR SCHOOL' : 'SEE HEALTH DEPT') + '</span>';
    html += '<p class="win-summary">' + escapeHtml(d.summary) + '</p>';
    html += '</div>';

    // Required vaccines
    if (required) {
      html += '<div class="win-section">';
      html += '<div class="win-h">► REQUIRED VACCINES</div>';
      html += '<ul class="vax-list">';
      d.requiredVaccines.forEach(function (v) {
        html += '<li>' + escapeHtml(v) + '</li>';
      });
      html += '</ul></div>';
    }

    // Exemptions
    html += '<div class="win-section">';
    html += '<div class="win-h">► EXEMPTIONS</div>';
    html += '<div class="exempt-grid">';
    html += tag('MEDICAL', e.medical);
    html += tag('RELIGIOUS', e.religious);
    html += tag('PHILOSOPHICAL', e.philosophical);
    html += '</div>';
    if (e.notes) html += '<p class="exempt-notes">' + escapeHtml(e.notes) + '</p>';
    html += '</div>';

    // Health dept link
    html += '<div class="win-section">';
    html += '<a class="win-link" href="' + escapeHtml(d.healthDeptUrl || '#') +
      '" target="_blank" rel="noopener noreferrer">VISIT ' +
      escapeHtml((d.name || '').toUpperCase()) + ' HEALTH DEPT ►</a>';
    if (d.healthDeptName) {
      html += '<p class="win-sources" style="margin-top:6px;">' +
        escapeHtml(d.healthDeptName) + '</p>';
    }
    html += '</div>';

    // Sources
    if (d.sources && d.sources.length) {
      html += '<div class="win-section win-sources">';
      html += '<div class="win-h">► SOURCES</div>';
      d.sources.slice(0, 6).forEach(function (s) {
        html += '<div>· <a href="' + escapeHtml(s) +
          '" target="_blank" rel="noopener noreferrer">' + escapeHtml(s) + '</a></div>';
      });
      html += '</div>';
    }

    winBody.innerHTML = html;
    winBody.scrollTop = 0;
    overlay.hidden = false;
    modalOpen = true;
    document.body.classList.add('modal-open');
    winClose.focus();
    document.addEventListener('keydown', onKeydown);
  }

  function tag(label, on) {
    return '<span class="exempt-tag ' + (on ? 'yes' : 'no') + '">' +
      label + ': ' + (on ? 'YES' : 'NO') + '</span>';
  }

  function closeWindow() {
    overlay.hidden = true;
    modalOpen = false;
    document.body.classList.remove('modal-open');
    // Block any ghost tap that fires just after the overlay disappears from
    // re-activating a tile that happened to be beneath the tap point.
    suppressUntil = Date.now() + 450;
    document.removeEventListener('keydown', onKeydown);
    var sel = mapEl.querySelector('.tile.selected');
    if (sel) sel.classList.remove('selected');
    hideTooltip();
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function onKeydown(ev) {
    if (ev.key === 'Escape') { closeWindow(); return; }
    // simple focus trap
    if (ev.key === 'Tab') {
      var focusables = overlay.querySelectorAll('button, a[href]');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault(); last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault(); first.focus();
      }
    }
  }

  winClose.addEventListener('click', closeWindow);

  // Close when the tap/click is on the dim backdrop itself (never when it is on
  // the window or a link inside it). We handle both click (desktop) and touchend
  // (mobile) so a tap on the backdrop reliably closes the window.
  overlay.addEventListener('click', function (ev) {
    if (ev.target === overlay) closeWindow();
  });
  overlay.addEventListener('touchend', function (ev) {
    if (ev.target === overlay) { ev.preventDefault(); closeWindow(); }
  }, { passive: false });

  // Links inside the modal open in a new tab (target="_blank"). We intentionally
  // do NOT close the window here: the map already has pointer-events disabled
  // while the modal is open, so nothing can leak through to a tile behind it.
  // Keeping the modal open avoids the close->ghost-tap race that previously
  // caused the wrong state's pop-up to appear on mobile. The user closes the
  // window explicitly with the ✕ button or by tapping the dim backdrop.

  // Keep the copyright year current
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
