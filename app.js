(function () {
  'use strict';

  var LS_KEY = 'prcl.draft.v1';
  var LS_CFG = 'prcl.cfg.v1';

  var UI = {
    zh: {
      skip: '跳到表單', title: 'PR 描述檢查清單產生器', subtitle: '送出 Pull Request 前，先在這裡把說明寫完整。',
      helpTitle: '使用說明（第一次使用請先看）',
      help1: '先選擇 PR 類型，下方欄位與提示會跟著改變。',
      help2: '依提示填寫；標有「必填」的欄位全部完成後，進度條會到 100%。',
      help3: '右側（手機在下方）會即時產生 Markdown，不需要懂 Markdown 語法。',
      help4: '按「一鍵複製」，再貼到 GitHub / GitLab 的 PR 描述框即可。',
      help5: '內容只存在你的瀏覽器（localStorage 草稿），不會上傳任何資料。產生的 Markdown 語言與目前介面語言相同。',
      formTitle: '填寫內容', progress: '完成度', pickType: '1. 選擇 PR 類型', clear: '清除草稿',
      previewTitle: 'Markdown 預覽', copy: '一鍵複製', previewLabel: '產生的 Markdown（可直接貼進 PR）',
      cfgTitle: '維護者：自訂欄位與提示（JSON 設定）',
      cfgHelp: '下方為目前使用的設定。維護者可直接修改 index.html 內 id="pr-config" 的 JSON 區塊作為預設值；也可在此即時試用（僅存在你的瀏覽器）。',
      cfgApply: '套用設定', cfgReset: '還原為頁面預設',
      footer: '純前端、無追蹤、無網路請求。MIT License。',
      langBtn: 'English', required: '必填', optional: '選填',
      allDone: '太棒了，必填欄位都完成了！可以複製了。',
      missingHead: '還差一點點，以下必填項目等你補上：',
      todo: '_（尚未填寫）_', typeLine: 'PR 類型', copied: '已複製到剪貼簿，可以貼到 PR 描述框了。',
      copiedMissing: '已複製，但還有 {n} 項必填未完成，建議補齊後再送出。',
      copyFail: '自動複製失敗，請在預覽框按 Ctrl+A、Ctrl+C 手動複製。',
      confirmClear: '確定要清除所有已填內容與草稿嗎？', cleared: '草稿已清除。',
      issueWarn: '請輸入數字，例如 12, 34', cfgOk: '設定已套用。', cfgReset2: '已還原為頁面預設設定。',
      cfgErr: '設定錯誤：', cfgBad: '設定中必須有 types 與 fields 物件。', cfgLoadErr: '頁面內 JSON 設定無法解析：'
    },
    en: {
      skip: 'Skip to form', title: 'PR Description Checklist Generator', subtitle: 'Write a complete description before you open your Pull Request.',
      helpTitle: 'How to use (read this first)',
      help1: 'Pick a PR type first; the fields and hints below will change.',
      help2: 'Follow the hints. When all fields marked "Required" are done, the bar reaches 100%.',
      help3: 'Markdown is generated live on the right (below on mobile). No Markdown knowledge needed.',
      help4: 'Press "Copy" and paste it into the PR description box on GitHub / GitLab.',
      help5: 'Everything stays in your browser (localStorage draft); nothing is uploaded. The Markdown language follows the current UI language.',
      formTitle: 'Your input', progress: 'Completion', pickType: '1. Choose PR type', clear: 'Clear draft',
      previewTitle: 'Markdown preview', copy: 'Copy', previewLabel: 'Generated Markdown (paste into your PR)',
      cfgTitle: 'Maintainers: customize fields & hints (JSON config)',
      cfgHelp: 'This is the active config. Maintainers can edit the JSON block with id="pr-config" in index.html as the default, or try changes here (stored only in your browser).',
      cfgApply: 'Apply config', cfgReset: 'Reset to page default',
      footer: 'Pure front-end, no tracking, no network requests. MIT License.',
      langBtn: '繁體中文', required: 'Required', optional: 'Optional',
      allDone: 'Great, all required fields are done! Ready to copy.',
      missingHead: 'Almost there. These required items are still open:',
      todo: '_(not filled in yet)_', typeLine: 'PR type', copied: 'Copied. Paste it into the PR description box.',
      copiedMissing: 'Copied, but {n} required item(s) are still empty. Consider completing them first.',
      copyFail: 'Auto-copy failed. Click the preview, press Ctrl+A then Ctrl+C.',
      confirmClear: 'Clear everything you entered and the saved draft?', cleared: 'Draft cleared.',
      issueWarn: 'Please enter numbers, e.g. 12, 34', cfgOk: 'Config applied.', cfgReset2: 'Reset to the page default config.',
      cfgErr: 'Config error: ', cfgBad: 'Config needs "types" and "fields" objects.', cfgLoadErr: 'Cannot parse the in-page JSON config: '
    }
  };

  var $ = function (id) { return document.getElementById(id); };
  var defaultCfgText = $('pr-config').textContent.trim();
  var cfg = null;
  var state = { lang: 'zh', type: null, values: {} };

  function ls(get, k, v) {
    try {
      if (get === 'get') return localStorage.getItem(k);
      if (get === 'set') localStorage.setItem(k, v);
      if (get === 'del') localStorage.removeItem(k);
    } catch (e) { /* storage unavailable */ }
    return null;
  }

  function t(k) { return UI[state.lang][k] || UI.zh[k] || k; }
  function tx(v) {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    return v[state.lang] || v.zh || v.en || '';
  }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'class') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }

  /* ---------- config ---------- */
  function validateCfg(c) {
    if (!c || typeof c.types !== 'object' || typeof c.fields !== 'object' || !Object.keys(c.types).length) {
      throw new Error(t('cfgBad'));
    }
    return c;
  }
  function loadCfg() {
    var saved = ls('get', LS_CFG);
    if (saved) {
      try { cfg = validateCfg(JSON.parse(saved)); $('cfg-edit').value = saved; return; } catch (e) { ls('del', LS_CFG); }
    }
    try {
      cfg = validateCfg(JSON.parse(defaultCfgText));
    } catch (e) {
      cfg = { fields: {}, types: {} };
      setMsg('cfg-msg', t('cfgLoadErr') + e.message, true);
    }
    $('cfg-edit').value = defaultCfgText;
  }
  function setMsg(id, msg, err) {
    var n = $(id);
    n.textContent = msg;
    n.className = 'status' + (err ? ' err' : '');
  }

  function typeFields() {
    var ty = cfg.types[state.type];
    if (!ty) return [];
    var out = [];
    (ty.fields || []).forEach(function (f) {
      var def = f;
      if (typeof f === 'string') {
        def = cfg.fields[f];
        if (!def) return;
        def = Object.assign({ id: f }, def);
      }
      if (!def.id) return;
      out.push(def);
    });
    return out;
  }

  /* ---------- state persistence ---------- */
  function save() {
    ls('set', LS_KEY, JSON.stringify({ lang: state.lang, type: state.type, values: state.values }));
  }
  function load() {
    var raw = ls('get', LS_KEY);
    if (!raw) return;
    try {
      var d = JSON.parse(raw);
      if (d.lang === 'zh' || d.lang === 'en') state.lang = d.lang;
      if (d.type) state.type = d.type;
      if (d.values && typeof d.values === 'object') state.values = d.values;
    } catch (e) { /* ignore broken draft */ }
  }

  /* ---------- helpers ---------- */
  function issueNums(v) { return (String(v || '').match(/\d+/g) || []); }
  function isVisible(f) {
    var s = f.showIf;
    if (!s) return true;
    return state.values[s.field] === s.equals;
  }
  function isFilled(f) {
    var v = state.values[f.id];
    if (f.kind === 'issue') return issueNums(v).length > 0;
    if (f.kind === 'yesno') return v === 'yes' || v === 'no';
    if (f.kind === 'checks') return Array.isArray(v) && v.length > 0;
    return typeof v === 'string' && v.trim() !== '';
  }

  /* ---------- form rendering ---------- */
  function renderStatic() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-Hant' : 'en';
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = t(n.getAttribute('data-i18n')); });
    $('btn-lang').textContent = t('langBtn');
  }

  function renderTypes() {
    var box = $('type-list');
    box.innerHTML = '';
    Object.keys(cfg.types).forEach(function (k) {
      var ty = cfg.types[k];
      var inp = el('input', { type: 'radio', name: 'pr-type', value: k });
      if (k === state.type) inp.checked = true;
      inp.addEventListener('change', function () { state.type = k; renderFields(); update(); });
      box.appendChild(el('label', {}, [inp, el('span', { text: (ty.icon ? ty.icon + ' ' : '') + tx(ty.label) })]));
    });
  }

  function renderFields() {
    var box = $('fields');
    box.innerHTML = '';
    typeFields().forEach(function (f) {
      var id = 'f-' + f.id, hid = 'h-' + f.id;
      var wrap = el('div', { class: 'field', 'data-id': f.id });
      var mark = el('span', { class: f.required ? 'req' : 'opt', text: f.required ? '(' + t('required') + ')' : '(' + t('optional') + ')' });
      var hint = el('div', { class: 'hint', id: hid, text: tx(f.hint) });
      var v = state.values[f.id];

      if (f.kind === 'yesno' || f.kind === 'checks') {
        var grp = el('div', { role: f.kind === 'yesno' ? 'radiogroup' : 'group', 'aria-labelledby': id + '-l', 'aria-describedby': hid });
        grp.appendChild(el('span', { class: 'lbl', id: id + '-l', text: tx(f.label) }, [mark]));
        wrap.appendChild(grp);
        grp.appendChild(hint);
        var opts = el('div', { class: 'opts' });
        if (f.kind === 'yesno') {
          [['yes', f.yes || { zh: '是', en: 'Yes' }], ['no', f.no || { zh: '否', en: 'No' }]].forEach(function (p, i) {
            var r = el('input', { type: 'radio', name: id, value: p[0], id: id + (i ? '-no' : '') });
            if (v === p[0]) r.checked = true;
            r.addEventListener('change', function () { state.values[f.id] = p[0]; update(); });
            opts.appendChild(el('label', {}, [r, el('span', { text: tx(p[1]) })]));
          });
        } else {
          (f.options || []).forEach(function (o, i) {
            var c = el('input', { type: 'checkbox', id: id + (i ? '-' + i : '') });
            if (Array.isArray(v) && v.indexOf(i) >= 0) c.checked = true;
            c.addEventListener('change', function () {
              var cur = Array.isArray(state.values[f.id]) ? state.values[f.id].slice() : [];
              var pos = cur.indexOf(i);
              if (c.checked && pos < 0) cur.push(i);
              if (!c.checked && pos >= 0) cur.splice(pos, 1);
              state.values[f.id] = cur.sort(function (a, b) { return a - b; });
              update();
            });
            opts.appendChild(el('label', {}, [c, el('span', { text: tx(o) })]));
          });
        }
        grp.appendChild(opts);
      } else {
        wrap.appendChild(el('label', { for: id, text: tx(f.label) }, [mark]));
        wrap.appendChild(hint);
        var inp;
        if (f.kind === 'textarea') inp = el('textarea', { id: id, rows: '4' });
        else inp = el('input', { type: 'text', id: id, inputmode: f.kind === 'issue' ? 'numeric' : 'text' });
        inp.setAttribute('aria-describedby', hid);
        if (f.required) inp.setAttribute('aria-required', 'true');
        if (f.placeholder) inp.setAttribute('placeholder', tx(f.placeholder));
        inp.value = typeof v === 'string' ? v : '';
        inp.addEventListener('input', function () { state.values[f.id] = inp.value; update(); });
        wrap.appendChild(inp);
        if (f.kind === 'issue') wrap.appendChild(el('div', { class: 'warn', id: id + '-w' }));
      }
      box.appendChild(wrap);
    });
  }

  /* ---------- markdown + progress ---------- */
  function buildMarkdown(fields) {
    var ty = cfg.types[state.type];
    var parts = [];
    if (ty) parts.push('**' + t('typeLine') + ':** ' + (ty.icon ? ty.icon + ' ' : '') + tx(ty.label));
    fields.forEach(function (f) {
      if (!isVisible(f)) return;
      var v = state.values[f.id], filled = isFilled(f), body;
      if (f.kind === 'checks') {
        body = (f.options || []).map(function (o, i) {
          return '- [' + (Array.isArray(v) && v.indexOf(i) >= 0 ? 'x' : ' ') + '] ' + tx(o);
        }).join('\n');
      } else if (f.kind === 'yesno') {
        if (!filled) { if (!f.required) return; body = t('todo'); }
        else body = ['yes', 'no'].map(function (k) {
          return '- [' + (v === k ? 'x' : ' ') + '] ' + tx(f[k] || (k === 'yes' ? { zh: '是', en: 'Yes' } : { zh: '否', en: 'No' }));
        }).join('\n');
      } else if (f.kind === 'issue') {
        if (!filled) { if (!f.required) return; body = t('todo'); }
        else body = issueNums(v).map(function (n) { return '- ' + (f.keyword || 'Closes') + ' #' + n; }).join('\n');
      } else {
        if (!filled) { if (!f.required) return; body = t('todo'); }
        else body = String(v).replace(/\s+$/, '');
      }
      parts.push('## ' + tx(f.heading || f.label) + '\n\n' + body);
    });
    return parts.join('\n\n') + '\n';
  }

  function update() {
    var fields = typeFields();
    var req = [], missing = [];
    fields.forEach(function (f) {
      var w = document.querySelector('.field[data-id="' + f.id + '"]');
      var vis = isVisible(f);
      if (w) w.hidden = !vis;
      if (f.kind === 'issue') {
        var warn = $('f-' + f.id + '-w');
        var raw = state.values[f.id];
        if (warn) warn.textContent = (raw && raw.trim() && !issueNums(raw).length) ? t('issueWarn') : '';
      }
      if (vis && f.required) { req.push(f); if (!isFilled(f)) missing.push(f); }
    });
    var pct = req.length ? Math.round((req.length - missing.length) * 100 / req.length) : 0;
    $('pct').textContent = pct + '%';
    $('bar').setAttribute('aria-valuenow', pct);
    $('bar-fill').style.width = pct + '%';
    $('bar-fill').className = 'bar-fill' + (pct === 100 ? ' done' : '');

    var m = $('missing');
    m.innerHTML = '';
    if (!state.type) {
      m.appendChild(el('div', { class: 'box', text: t('pickType') }));
    } else if (!missing.length) {
      m.appendChild(el('div', { class: 'box ok', text: t('allDone') }));
    } else {
      var ul = el('ul');
      missing.forEach(function (f) {
        var b = el('button', { type: 'button', text: tx(f.heading || f.label) });
        b.addEventListener('click', function () {
          var target = $('f-' + f.id);
          if (target) { target.scrollIntoView({ block: 'center' }); target.focus(); }
        });
        ul.appendChild(el('li', {}, [b]));
      });
      m.appendChild(el('div', { class: 'box' }, [el('div', { text: t('missingHead') }), ul]));
    }
    $('out').value = state.type ? buildMarkdown(fields) : '';
    update.missingCount = missing.length;
    save();
  }

  /* ---------- actions ---------- */
  function copy() {
    var ta = $('out');
    var n = update.missingCount || 0;
    function done() { setMsg('copy-status', n ? t('copiedMissing').replace('{n}', n) : t('copied')); }
    function fallback() {
      try {
        ta.focus(); ta.select();
        if (document.execCommand('copy')) { done(); return; }
      } catch (e) { /* fall through */ }
      setMsg('copy-status', t('copyFail'), true);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(ta.value).then(done, fallback);
    } else fallback();
  }

  function render() {
    if (!cfg.types[state.type]) state.type = Object.keys(cfg.types)[0] || null;
    renderStatic();
    renderTypes();
    renderFields();
    update();
  }

  function init() {
    load();
    loadCfg();
    $('btn-lang').addEventListener('click', function () {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      setMsg('copy-status', '');
      render();
    });
    $('btn-copy').addEventListener('click', copy);
    $('btn-clear').addEventListener('click', function () {
      if (!window.confirm(t('confirmClear'))) return;
      state.values = {};
      ls('del', LS_KEY);
      renderFields();
      update();
      setMsg('copy-status', t('cleared'));
    });
    $('cfg-apply').addEventListener('click', function () {
      try {
        var text = $('cfg-edit').value;
        cfg = validateCfg(JSON.parse(text));
        ls('set', LS_CFG, text);
        render();
        setMsg('cfg-msg', t('cfgOk'));
      } catch (e) { setMsg('cfg-msg', t('cfgErr') + e.message, true); }
    });
    $('cfg-reset').addEventListener('click', function () {
      ls('del', LS_CFG);
      $('cfg-edit').value = defaultCfgText;
      try { cfg = validateCfg(JSON.parse(defaultCfgText)); render(); setMsg('cfg-msg', t('cfgReset2')); }
      catch (e) { setMsg('cfg-msg', t('cfgErr') + e.message, true); }
    });
    render();
  }

  init();
})();
