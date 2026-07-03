
    let state = {
      type: 'linear',
      angle: 135,
      stops: [
        { color: '#7c3aed', position: 0, alpha: 100 },
        { color: '#6366f1', position: 50, alpha: 100 },
        { color: '#3b82f6', position: 100, alpha: 100 }
      ],
      selectedStop: 0,
      shape: 'circle',
      position: 'center',
      size: 'farthest-corner',
      repeat: 'no-repeat',
      animated: false,
      animSpeed: 4,
      format: 'css'
    };

    let history = JSON.parse(localStorage.getItem('gradientHistory') || '[]');
    let currentFormat = 'css';

    // Presets
    const presets = [
      { name: 'Фиолетовый закат', colors: ['#7c3aed', '#6366f1', '#3b82f6'], angle: 135 },
      { name: 'Закат', colors: ['#ff6b6b', '#feca57', '#ff9ff3'], angle: 135 },
      { name: 'Океан', colors: ['#667eea', '#764ba2', '#f093fb'], angle: 135 },
      { name: 'Лес', colors: ['#11998e', '#38ef7d', '#a8edea'], angle: 135 },
      { name: 'Неон', colors: ['#f093fb', '#f5576c', '#4facfe'], angle: 135 },
      { name: 'Огонь', colors: ['#f12711', '#f5af19'], angle: 135 },
      { name: 'Космос', colors: ['#0f0c29', '#302b63', '#24243e'], angle: 135 },
      { name: 'Радуга', colors: ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#0088ff', '#8800ff'], angle: 90 },
      { name: 'Мята', colors: ['#a8edea', '#fed6e3'], angle: 135 },
      { name: 'Персик', colors: ['#ffecd2', '#fcb69f'], angle: 135 },
      { name: 'Лаванда', colors: ['#a18cd1', '#fbc2eb'], angle: 135 },
      { name: 'Синий лёд', colors: ['#e0c3fc', '#8ec5fc'], angle: 135 },
      { name: 'Золото', colors: ['#f7971e', '#ffd200'], angle: 135 },
      { name: 'Коралл', colors: ['#ff9a9e', '#fecfef'], angle: 135 },
      { name: 'Изумруд', colors: ['#43e97b', '#38f9d7'], angle: 135 },
      { name: 'Пурпур', colors: ['#667eea', '#764ba2'], angle: 135 },
      { name: 'Розовый фламинго', colors: ['#ee9ca7', '#ffdde1'], angle: 135 },
      { name: 'Северное сияние', colors: ['#00c6ff', '#0072ff', '#7c3aed'], angle: 135 },
      { name: 'Тропик', colors: ['#fc466b', '#3f5efb'], angle: 135 },
      { name: 'Сахарная вата', colors: ['#e8cbc0', '#636fa4'], angle: 135 },
    ];

    // Initialize
    function init() {
      attachListeners();
      renderPresets();
      renderHistory();
      updateAll();
    }

    function attachListeners() {
      document.getElementById('gradientType').addEventListener('change', e => {
        state.type = e.target.value;
        document.getElementById('directionSection').style.display =
          state.type === 'linear' ? 'block' : 'none';
        document.getElementById('radialOptions').style.display =
          (state.type === 'radial' || state.type === 'conic') ? 'block' : 'none';
        updateAll();
      });

      document.getElementById('angleSlider').addEventListener('input', e => {
        state.angle = parseInt(e.target.value);
        document.getElementById('angleDisplay').textContent = state.angle + '°';
        updateAll();
      });

      document.querySelectorAll('.dir-btn').forEach(btn => {
        btn.addEventListener('click', function () {
          document.querySelectorAll('.dir-btn').forEach(b => b.classList.remove('active'));
          this.classList.add('active');
          state.angle = parseInt(this.dataset.angle);
          document.getElementById('angleSlider').value = state.angle;
          document.getElementById('angleDisplay').textContent = state.angle + '°';
          updateAll();
        });
      });

      document.getElementById('currentColorPicker').addEventListener('input', e => {
        state.stops[state.selectedStop].color = e.target.value;
        document.getElementById('currentHex').value = e.target.value;
        document.getElementById('currentSwatch').style.background = e.target.value;
        updateAll();
      });

      document.getElementById('currentHex').addEventListener('change', e => {
        let val = e.target.value;
        if (!val.startsWith('#')) val = '#' + val;
        if (/^#[0-9a-fA-F]{6}$/.test(val)) {
          state.stops[state.selectedStop].color = val;
          document.getElementById('currentColorPicker').value = val;
          document.getElementById('currentSwatch').style.background = val;
          updateAll();
        }
      });

      document.getElementById('alphaSlider').addEventListener('input', e => {
        state.stops[state.selectedStop].alpha = parseInt(e.target.value);
        document.getElementById('alphaDisplay').textContent = e.target.value + '%';
        updateAll();
      });

      document.getElementById('positionSlider').addEventListener('input', e => {
        state.stops[state.selectedStop].position = parseInt(e.target.value);
        document.getElementById('positionDisplay').textContent = e.target.value + '%';
        updateAll();
      });

      document.getElementById('shapeSelect').addEventListener('change', e => { state.shape = e.target.value; updateAll(); });
      document.getElementById('positionSelect').addEventListener('change', e => { state.position = e.target.value; updateAll(); });
      document.getElementById('sizeSelect').addEventListener('change', e => { state.size = e.target.value; updateAll(); });
      document.getElementById('repeatSelect').addEventListener('change', e => { state.repeat = e.target.value; updateAll(); });

      document.getElementById('animSpeed').addEventListener('input', e => {
        state.animSpeed = parseInt(e.target.value);
        document.getElementById('animSpeedDisplay').textContent = e.target.value + 'с';
        updateAll();
      });

      // Gradient bar click
      document.getElementById('gradientBarContainer').addEventListener('click', e => {
        const rect = e.currentTarget.getBoundingClientRect();
        const pos = Math.round(((e.clientX - rect.left) / rect.width) * 100);
        addStopAtPosition(pos);
      });
    }

    function updateAll() {
      updateGradientBar();
      updatePreviews();
      updateCSS();
      updateHarmony();
      updateEditor();
    }

    function updateEditor() {
      const stop = state.stops[state.selectedStop];
      if (stop) {
        document.getElementById('currentColorPicker').value = stop.color;
        document.getElementById('currentHex').value = stop.color;
        document.getElementById('currentSwatch').style.background = stop.color;
        document.getElementById('alphaSlider').value = stop.alpha;
        document.getElementById('alphaDisplay').textContent = stop.alpha + '%';
        document.getElementById('positionSlider').value = stop.position;
        document.getElementById('positionDisplay').textContent = stop.position + '%';
      }
    }

    function getGradientString(forText = false) {
      const colors = state.stops.map(s => {
        const alpha = s.alpha / 100;
        const hex = s.color;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        if (alpha < 1) {
          return `rgba(${r},${g},${b},${alpha}) ${s.position}%`;
        }
        return `${hex} ${s.position}%`;
      }).join(', ');

      let gradient = '';
      if (state.type === 'linear') {
        gradient = `linear-gradient(${state.angle}deg, ${colors})`;
      } else if (state.type === 'radial') {
        gradient = `radial-gradient(${state.shape} at ${state.position}, ${colors})`;
      } else if (state.type === 'conic') {
        gradient = `conic-gradient(from ${state.angle}deg at ${state.position}, ${colors})`;
      }

      if (state.repeat !== 'no-repeat') {
        gradient = `repeating-${gradient}`;
      }

      return gradient;
    }

    function updateGradientBar() {
      const bar = document.getElementById('gradientBar');
      const colors = state.stops.map(s => `${s.color} ${s.position}%`).join(', ');
      bar.style.background = `linear-gradient(90deg, ${colors})`;

      // Render stops
      const container = document.getElementById('gradientBarContainer');
      container.querySelectorAll('.gradient-bar-stop').forEach(el => el.remove());

      state.stops.forEach((stop, i) => {
        const el = document.createElement('div');
        el.className = 'gradient-bar-stop' + (i === state.selectedStop ? ' selected' : '');
        el.style.left = stop.position + '%';
        el.style.background = stop.color;
        el.addEventListener('click', e => {
          e.stopPropagation();
          state.selectedStop = i;
          updateAll();
        });
        container.appendChild(el);
      });
    }

    function updatePreviews() {
      const gradient = getGradientString();
      const animatedClass = state.animated ? ' animated-gradient' : '';

      // Text
      const textEl = document.getElementById('textPreview');
      const textSub = document.getElementById('textPreviewSub');
      textEl.style.background = gradient;
      textEl.style.webkitBackgroundClip = 'text';
      textEl.style.backgroundClip = 'text';
      textEl.style.webkitTextFillColor = 'transparent';
      textEl.style.color = 'transparent';
      textSub.style.background = gradient;
      textSub.style.webkitBackgroundClip = 'text';
      textSub.style.backgroundClip = 'text';
      textSub.style.webkitTextFillColor = 'transparent';
      textSub.style.color = 'transparent';

      // BG
      const bg = document.getElementById('bgPreview');
      bg.style.background = gradient;
      bg.className = 'bg-preview-box' + animatedClass;

      // UI Elements
      document.getElementById('uiBtn').style.background = gradient;
      document.getElementById('uiCard').style.background = gradient;
      document.getElementById('uiBadge').style.background = gradient;
      document.getElementById('uiAvatar').style.background = gradient;
      document.getElementById('uiProgress').style.background = gradient;
      document.getElementById('uiInput').style.background = gradient;

      // Animated
      if (state.animated) {
        [textEl, textSub, bg, document.getElementById('uiBtn'),
          document.getElementById('uiCard'), document.getElementById('uiBadge'),
          document.getElementById('uiAvatar'), document.getElementById('uiProgress'),
          document.getElementById('uiInput')].forEach(el => {
            el.style.backgroundSize = '200% 200%';
            el.style.animation = `gradientShift ${state.animSpeed}s ease infinite`;
          });
      } else {
        [textEl, textSub, bg, document.getElementById('uiBtn'),
          document.getElementById('uiCard'), document.getElementById('uiBadge'),
          document.getElementById('uiAvatar'), document.getElementById('uiProgress'),
          document.getElementById('uiInput')].forEach(el => {
            el.style.animation = 'none';
          });
      }
    }

    function updateCSS() {
      const gradient = getGradientString();
      let code = '';

      switch (currentFormat) {
        case 'css':
          code = `/* Фоновый градиент */\nbackground: ${gradient};\n\n/* Текстовый градиент */\nbackground: ${gradient};\n-webkit-background-clip: text;\n-webkit-text-fill-color: transparent;\nbackground-clip: text;\ncolor: transparent;`;
          break;
        case 'scss':
          code = `$gradient: ${gradient};\n\n.element {\n  background: $gradient;\n}\n\n.text {\n  background: $gradient;\n  -webkit-background-clip: text;\n  -webkit-text-fill-color: transparent;\n  background-clip: text;\n  color: transparent;\n}`;
          break;
        case 'tailwind':
          const customName = 'custom-gradient';
          code = `/* tailwind.config.js */\nmodule.exports = {\n  theme: {\n    extend: {\n      backgroundImage: {\n        '${customName}': '${gradient}',\n      },\n    },\n  },\n}\n\n/* Использование: */\n<div class="bg-${customName}"></div>`;
          break;
        case 'svg':
          const svgGrad = generateSVGGradient();
          code = svgGrad;
          break;
        case 'react':
          code = `const gradientStyle = {\n  background: '${gradient}',\n};\n\n// Для текста:\nconst textGradientStyle = {\n  background: '${gradient}',\n  WebkitBackgroundClip: 'text',\n  WebkitTextFillColor: 'transparent',\n  backgroundClip: 'text',\n  color: 'transparent',\n};\n\n// Использование:\n<div style={gradientStyle}>Фон</div>\n<h2 style={textGradientStyle}>Текст</h2>`;
          break;
      }

      const output = document.getElementById('cssOutput');
      output.innerHTML = `<button class="css-copy-btn" onclick="copyCSS()">Копировать</button>${escapeHtml(code)}`;
    }

    function generateSVGGradient() {
      const id = 'grad1';
      let svgDef = '';

      if (state.type === 'linear') {
        const rad = state.angle * Math.PI / 180;
        const x1 = Math.round((1 - Math.cos(rad)) / 2 * 100);
        const y1 = Math.round((1 - Math.sin(rad)) / 2 * 100);
        const x2 = 100 - x1;
        const y2 = 100 - y1;
        svgDef = `<linearGradient id="${id}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">`;
      } else if (state.type === 'radial') {
        svgDef = `<radialGradient id="${id}" cx="50%" cy="50%" r="50%">`;
      } else {
        svgDef = `<linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%">`;
      }

      state.stops.forEach(s => {
        const alpha = s.alpha / 100;
        const hex = s.color;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        svgDef += `\n  <stop offset="${s.position}%" stop-color="rgba(${r},${g},${b},${alpha})"/>`;
      });

      svgDef += `\n</linearGradient>`;

      return `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">\n  <defs>\n    ${svgDef}\n  </defs>\n  <rect width="100%" height="100%" fill="url(#${id})"/>\n</svg>`;
    }

    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    function switchFormat(format) {
      currentFormat = format;
      document.querySelectorAll('.css-tab').forEach(t => t.classList.remove('active'));
      document.querySelector(`[data-format="${format}"]`).classList.add('active');
      updateCSS();
    }

    // Stop management
    function addStopAtPosition(pos) {
      // Interpolate color
      let color = '#888888';
      for (let i = 0; i < state.stops.length - 1; i++) {
        if (pos >= state.stops[i].position && pos <= state.stops[i + 1].position) {
          const t = (pos - state.stops[i].position) / (state.stops[i + 1].position - state.stops[i].position);
          color = interpolateColor(state.stops[i].color, state.stops[i + 1].color, t);
          break;
        }
      }

      const newStop = { color, position: pos, alpha: 100 };
      state.stops.push(newStop);
      state.stops.sort((a, b) => a.position - b.position);
      state.selectedStop = state.stops.indexOf(newStop);
      updateAll();
    }

    function addStopAtCurrent() {
      const pos = state.stops[state.selectedStop].position;
      addStopAtPosition(Math.min(100, pos + 20));
    }

    function removeSelectedStop() {
      if (state.stops.length <= 2) {
        showToast('️ Нужно минимум 2 цвета');
        return;
      }
      state.stops.splice(state.selectedStop, 1);
      state.selectedStop = Math.max(0, state.selectedStop - 1);
      updateAll();
    }

    function interpolateColor(c1, c2, t) {
      const r1 = parseInt(c1.slice(1, 3), 16), g1 = parseInt(c1.slice(3, 5), 16), b1 = parseInt(c1.slice(5, 7), 16);
      const r2 = parseInt(c2.slice(1, 3), 16), g2 = parseInt(c2.slice(3, 5), 16), b2 = parseInt(c2.slice(5, 7), 16);
      const r = Math.round(r1 + (r2 - r1) * t);
      const g = Math.round(g1 + (g2 - g1) * t);
      const b = Math.round(b1 + (b2 - b1) * t);
      return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
    }

    // Harmony
    function updateHarmony() {
      const baseColor = state.stops[state.selectedStop].color;
      const hsl = hexToHSL(baseColor);
      const harmonies = [
        baseColor,
        hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l),
        hslToHex((hsl.h + 60) % 360, hsl.s, hsl.l),
        hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l),
        hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l),
      ];

      const container = document.getElementById('harmonyColors');
      container.innerHTML = harmonies.map(c =>
        `<div class="harmony-color" style="background:${c}" onclick="applyHarmonyColor('${c}')"></div>`
      ).join('');
    }

    function applyHarmonyColor(color) {
      state.stops[state.selectedStop].color = color;
      updateAll();
    }

    function hexToHSL(hex) {
      let r = parseInt(hex.slice(1, 3), 16) / 255;
      let g = parseInt(hex.slice(3, 5), 16) / 255;
      let b = parseInt(hex.slice(5, 7), 16) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h, s, l = (max + min) / 2;
      if (max === min) { h = s = 0; }
      else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
          case g: h = ((b - r) / d + 2) / 6; break;
          case b: h = ((r - g) / d + 4) / 6; break;
        }
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    function hslToHex(h, s, l) {
      s /= 100; l /= 100;
      const a = s * Math.min(l, 1 - l);
      const f = n => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
      };
      return `#${f(0)}${f(8)}${f(4)}`;
    }

    // Animation
    function toggleAnimation() {
      state.animated = !state.animated;
      document.getElementById('animToggle').classList.toggle('active', state.animated);
      document.getElementById('animSpeedControl').style.display = state.animated ? 'block' : 'none';
      updateAll();
    }

    // Random
    function randomGradient() {
      const numStops = 2 + Math.floor(Math.random() * 3);
      state.stops = [];
      for (let i = 0; i < numStops; i++) {
        state.stops.push({
          color: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
          position: Math.round((i / (numStops - 1)) * 100),
          alpha: 100
        });
      }
      state.angle = Math.floor(Math.random() * 360);
      state.selectedStop = 0;
      document.getElementById('angleSlider').value = state.angle;
      document.getElementById('angleDisplay').textContent = state.angle + '°';
      updateAll();
      saveToHistory();
    }

    // Presets
    function renderPresets() {
      const grid = document.getElementById('presetsGrid');
      grid.innerHTML = presets.map((p, i) => {
        const grad = `linear-gradient(135deg, ${p.colors.join(', ')})`;
        return `<div class="preset-item" style="background:${grad}" onclick="applyPreset(${i})">
                    <span class="preset-name">${p.name}</span>
                </div>`;
      }).join('');
    }

    function applyPreset(index) {
      const p = presets[index];
      state.stops = p.colors.map((c, i) => ({
        color: c,
        position: Math.round((i / (p.colors.length - 1)) * 100),
        alpha: 100
      }));
      state.angle = p.angle;
      state.selectedStop = 0;
      document.getElementById('angleSlider').value = state.angle;
      document.getElementById('angleDisplay').textContent = state.angle + '°';
      updateAll();
      closeModal('presetsModal');
      saveToHistory();
    }

    function showPresetsModal() {
      document.getElementById('presetsModal').classList.add('show');
    }

    // History
    function saveToHistory() {
      const entry = JSON.parse(JSON.stringify(state));
      entry.timestamp = Date.now();
      history.unshift(entry);
      if (history.length > 20) history.pop();
      localStorage.setItem('gradientHistory', JSON.stringify(history));
      renderHistory();
      showToast('💾 Сохранено в историю');
    }

    function renderHistory() {
      const list = document.getElementById('historyList');
      if (history.length === 0) {
        list.innerHTML = '<span style="color:var(--text-secondary);font-size:0.85em">История пуста</span>';
        return;
      }
      list.innerHTML = history.map((h, i) => {
        const colors = h.stops.map(s => `${s.color} ${s.position}%`).join(', ');
        const grad = `linear-gradient(135deg, ${colors})`;
        return `<div class="history-item" style="background:${grad}" onclick="loadHistory(${i})" title="${h.type} ${h.angle}°"></div>`;
      }).join('');
    }

    function loadHistory(index) {
      const entry = history[index];
      state = { ...entry, stops: entry.stops.map(s => ({ ...s })) };
      document.getElementById('gradientType').value = state.type;
      document.getElementById('angleSlider').value = state.angle;
      document.getElementById('angleDisplay').textContent = state.angle + '°';
      document.getElementById('animToggle').classList.toggle('active', state.animated);
      updateAll();
      showToast('📂 Загружено из истории');
    }

    function clearHistory() {
      if (confirm('Очистить историю?')) {
        history = [];
        localStorage.removeItem('gradientHistory');
        renderHistory();
        showToast('🗑️ История очищена');
      }
    }

    // Copy
    function copyCSS() {
      const code = document.getElementById('cssOutput').textContent.replace('Копировать', '').trim();
      navigator.clipboard.writeText(code).then(() => {
        showToast('✅ CSS скопирован!');
      }).catch(() => {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('✅ CSS скопирован!');
      });
    }

    // Import
    function showImportModal() {
      document.getElementById('importModal').classList.add('show');
    }

    function importCSS() {
      const css = document.getElementById('importTextarea').value.trim();
      try {
        // Parse linear-gradient
        const linearMatch = css.match(/linear-gradient\((\d+)deg,\s*(.+)\)/i);
        if (linearMatch) {
          state.type = 'linear';
          state.angle = parseInt(linearMatch[1]);
          parseColorStops(linearMatch[2]);
          document.getElementById('gradientType').value = 'linear';
          document.getElementById('angleSlider').value = state.angle;
          document.getElementById('angleDisplay').textContent = state.angle + '°';
          updateAll();
          closeModal('importModal');
          showToast('✅ Градиент импортирован!');
          return;
        }

        const radialMatch = css.match(/radial-gradient\((.+?)\)/i);
        if (radialMatch) {
          state.type = 'radial';
          parseColorStops(radialMatch[1].split(',').slice(-state.stops.length || -2).join(',') || radialMatch[1]);
          updateAll();
          closeModal('importModal');
          showToast('✅ Градиент импортирован!');
          return;
        }

        showToast('⚠️ Не удалось распознать формат');
      } catch (e) {
        showToast('⚠️ Ошибка парсинга');
      }
    }

    function parseColorStops(str) {
      const stops = [];
      const parts = str.split(/,(?=\s*#|\s*rgb|\s*rgba)/);
      parts.forEach((part, i) => {
        const match = part.trim().match(/(#[0-9a-fA-F]{6,8}|rgba?\([^)]+\))\s*(\d+)?%?/);
        if (match) {
          stops.push({
            color: match[1].length <= 7 ? match[1] : '#888888',
            position: match[2] ? parseInt(match[2]) : Math.round((i / (parts.length - 1)) * 100),
            alpha: 100
          });
        }
      });
      if (stops.length >= 2) {
        state.stops = stops;
        state.selectedStop = 0;
      }
    }

    // Export
    function exportGradient() {
      const data = JSON.stringify(state, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gradient.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('📤 Экспортировано!');
    }

    // Download PNG
    function downloadPNG() {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 600;
      const ctx = canvas.getContext('2d');

      if (state.type === 'linear') {
        const rad = state.angle * Math.PI / 180;
        const x1 = 400 - Math.cos(rad) * 500;
        const y1 = 300 - Math.sin(rad) * 500;
        const x2 = 400 + Math.cos(rad) * 500;
        const y2 = 300 + Math.sin(rad) * 500;
        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        state.stops.forEach(s => {
          const rgba = hexToRGBA(s.color, s.alpha / 100);
          grad.addColorStop(s.position / 100, rgba);
        });
        ctx.fillStyle = grad;
      } else if (state.type === 'radial') {
        const grad = ctx.createRadialGradient(400, 300, 0, 400, 300, 400);
        state.stops.forEach(s => {
          const rgba = hexToRGBA(s.color, s.alpha / 100);
          grad.addColorStop(s.position / 100, rgba);
        });
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = state.stops[0].color;
      }

      ctx.fillRect(0, 0, 800, 600);

      canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'gradient.png';
        a.click();
        URL.revokeObjectURL(url);
        showToast('🖼️ PNG сохранён!');
      });
    }

    function hexToRGBA(hex, alpha) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }

    // Modal
    function closeModal(id) {
      document.getElementById(id).classList.remove('show');
    }

    // Toast
    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2500);
    }

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) overlay.classList.remove('show');
      });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if (e.ctrlKey && e.key === 'c' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        copyCSS();
      }
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
      }
    });
    // Init
    init();
