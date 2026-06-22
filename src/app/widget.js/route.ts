import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const host = request.headers.get('host') || 'feedbackflow.io'
  const protocol = host.includes('localhost') ? 'http' : 'https'
  const apiBase = `${protocol}://${host}`

  const js = `
(function() {
  'use strict';
  if (document.getElementById('ff-widget-loaded')) return;

  var script = document.currentScript;
  var projectId = script ? script.getAttribute('data-project') : null;
  if (!projectId) { console.warn('FeedbackFlow: data-project attribute required'); return; }

  var config = {
    primary_color: '#6366f1',
    position: 'bottom-right',
    title: 'Feedback',
    show_email: true,
    lang: 'en',
    theme: 'dark',
    categories: []
  };

  var LANG = {
    en: { title: 'Feedback', label: "What's on your mind?", details: 'Details (optional)', category: 'Category', email: 'Email (optional, for updates)', submit: 'Send Feedback', thanks: '✓ Thanks for your feedback!', error: 'Something went wrong', powered: 'Powered by', placeholder_title: 'Dark mode would be great...', placeholder_desc: 'Tell us more...', placeholder_email: 'you@example.com' },
    tr: { title: 'Geri Bildirim', label: 'Aklında ne var?', details: 'Detay (isteğe bağlı)', category: 'Kategori', email: 'E-posta (bildirim için)', submit: 'Gönder', thanks: '✓ Geri bildirimin için teşekkürler!', error: 'Bir hata oluştu', powered: 'Tarafından', placeholder_title: 'Karanlık mod harika olurdu...', placeholder_desc: 'Biraz daha detay...', placeholder_email: 'ornek@mail.com' }
  };

  // ====== Fetch project settings ======
  fetch('${apiBase}/api/widget-settings?project_id=' + projectId)
    .then(function(r) { return r.json(); })
    .then(function(settings) {
      if (settings.primary_color) config.primary_color = settings.primary_color;
      if (settings.position) config.position = settings.position;
      if (settings.title) config.title = settings.title;
      if (settings.language) config.lang = settings.language;
      if (typeof settings.show_email_field !== 'undefined') config.show_email = settings.show_email_field;
      if (settings.categories && settings.categories.length > 0) config.categories = settings.categories;
      if (settings.theme) config.theme = settings.theme;

      // Auto-detect theme from host page
      if (config.theme === 'auto') {
        var hostBg = getComputedStyle(document.body).backgroundColor;
        var isLight = hostBg && hostBg !== 'rgba(0, 0, 0, 0)' && hostBg.indexOf('rgb(0,') === -1 && hostBg.indexOf('rgb(1') === -1 && hostBg.indexOf('rgb(2') === -1 && hostBg.indexOf('rgb(3') === -1;
        var htmlTheme = document.documentElement.getAttribute('data-theme') || document.documentElement.className;
        var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        config.theme = (isLight || htmlTheme.includes('light') || !prefersDark) ? 'light' : 'dark';
      }
      initWidget();
    })
    .catch(function() { initWidget(); });

  function initWidget() {
    var t = LANG[config.lang] || LANG.en;
    var cats = config.categories.length > 0 ? config.categories : [
      { value: 'feature', label: '✨ Feature', enabled: true },
      { value: 'bug', label: '🐛 Bug', enabled: true },
      { value: 'improvement', label: '📝 Improvement', enabled: true },
      { value: 'other', label: '💡 Other', enabled: true }
    ];

    // ====== STYLES ======
    var isLight = config.theme === 'light';
    var T = {
      bg: isLight ? '#fff' : '#1a1a1a',
      bg2: isLight ? '#f5f5f5' : '#262626',
      border: isLight ? '#e5e5e5' : '#333',
      text: isLight ? '#111' : '#fff',
      sub: isLight ? '#666' : '#aaa',
      muted: isLight ? '#999' : '#555',
      overlay: isLight ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.5)',
      shadow: isLight ? '0 20px 60px rgba(0,0,0,0.1)' : '0 20px 60px rgba(0,0,0,0.5)',
    };

    var styles = document.createElement('style');
    styles.id = 'ff-widget-loaded';
    styles.textContent = [
      '.ff-btn{position:fixed;z-index:9999;width:48px;height:48px;border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 12px rgba(0,0,0,0.25);transition:transform 0.2s;color:#fff}',
      '.ff-btn:hover{transform:scale(1.1)}',
      '.ff-btn-br{bottom:20px;right:20px}',
      '.ff-btn-bl{bottom:20px;left:20px}',
      '.ff-overlay{position:fixed;inset:0;background:' + T.overlay + ';z-index:10000;display:none;align-items:center;justify-content:center}',
      '.ff-overlay.open{display:flex}',
      '.ff-modal{background:' + T.bg + ';border-radius:16px;width:90vw;max-width:420px;max-height:85vh;overflow-y:auto;box-shadow:' + T.shadow + ';border:1px solid ' + T.border + ';animation:ffSlideUp 0.3s ease}',
      '@keyframes ffSlideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}',
      '.ff-header{padding:20px 20px 0;display:flex;justify-content:space-between;align-items:center}',
      '.ff-title{color:' + T.text + ';font-size:18px;font-weight:600;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif}',
      '.ff-close{background:none;border:none;color:' + T.sub + ';font-size:24px;cursor:pointer;padding:4px;line-height:1}',
      '.ff-close:hover{color:' + T.text + '}',
      '.ff-body{padding:16px 20px 20px}',
      '.ff-field{margin-bottom:14px}',
      '.ff-label{display:block;color:' + T.sub + ';font-size:12px;font-weight:500;margin-bottom:4px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif}',
      '.ff-input,.ff-textarea{width:100%;padding:10px 12px;border-radius:8px;border:1px solid ' + T.border + ';background:' + T.bg2 + ';color:' + T.text + ';font-size:14px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;outline:none;box-sizing:border-box}',
      '.ff-input::placeholder,.ff-textarea::placeholder{color:' + T.muted + '}',
      '.ff-input:focus,.ff-textarea:focus{border-color:' + config.primary_color + '}',
      '.ff-textarea{resize:vertical;min-height:80px}',
      '.ff-cats{display:flex;gap:6px;flex-wrap:wrap}',
      '.ff-cat{padding:6px 12px;border-radius:20px;border:1px solid ' + T.border + ';background:transparent;color:' + T.sub + ';font-size:13px;cursor:pointer;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;white-space:nowrap}',
      '.ff-cat:hover{border-color:' + config.primary_color + ';color:' + T.text + '}',
      '.ff-cat.active{background:' + config.primary_color + ';border-color:' + config.primary_color + ';color:#fff}',
      '.ff-submit{width:100%;padding:12px;border-radius:10px;border:none;background:' + config.primary_color + ';color:#fff;font-size:14px;font-weight:600;cursor:pointer;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif}',
      '.ff-submit:hover{opacity:0.9}',
      '.ff-submit:disabled{opacity:0.5;cursor:not-allowed}',
      '.ff-toast{position:fixed;bottom:80px;right:20px;background:#22c55e;color:#fff;padding:12px 20px;border-radius:10px;font-size:14px;z-index:10001;animation:ffSlideUp 0.3s ease;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif}',
      '.ff-toast.error{background:#ef4444}',
      '.ff-powered{text-align:center;padding:0 20px 16px;font-size:11px;color:' + T.muted + ';font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif}',
      '.ff-powered a{color:' + config.primary_color + ';text-decoration:none}'
    ].join('\\n');
    document.head.appendChild(styles);

    // ====== HTML ======
    var btnPos = config.position === 'bottom-left' ? 'ff-btn-bl' : 'ff-btn-br';
    var btn = document.createElement('button');
    btn.className = 'ff-btn ' + btnPos;
    btn.style.background = config.primary_color;
    btn.innerHTML = '💬';
    btn.title = config.title;
    document.body.appendChild(btn);

    var catButtons = cats.map(function(c) {
      return '<button class="ff-cat' + (c.value === 'feature' ? ' active' : '') + '" data-cat="' + c.value + '">' + c.label + '</button>';
    }).join('');

    var emailField = config.show_email
      ? '<div class="ff-field"><label class="ff-label">' + t.email + '</label><input class="ff-input" type="email" placeholder="' + t.placeholder_email + '" /></div>'
      : '';

    var overlay = document.createElement('div');
    overlay.className = 'ff-overlay';
    overlay.innerHTML = [
      '<div class="ff-modal">',
      '<div class="ff-header"><span class="ff-title">💬 ' + config.title + '</span><button class="ff-close">&times;</button></div>',
      '<div class="ff-body">',
      '<div class="ff-field"><label class="ff-label">' + t.label + '</label><input class="ff-input" type="text" placeholder="' + t.placeholder_title + '" maxlength="200" /></div>',
      '<div class="ff-field"><label class="ff-label">' + t.details + '</label><textarea class="ff-textarea" placeholder="' + t.placeholder_desc + '" maxlength="1000"></textarea></div>',
      '<div class="ff-field"><label class="ff-label">' + t.category + '</label><div class="ff-cats">' + catButtons + '</div></div>',
      emailField,
      '<button class="ff-submit">' + t.submit + '</button>',
      '</div>',
      '<div class="ff-powered">' + t.powered + ' <a href="' + '${apiBase}' + '" target="_blank">FeedbackFlow</a></div>',
      '</div>'
    ].join('');
    document.body.appendChild(overlay);

    // ====== LOGIC ======
    var activeCategory = cats.length > 0 ? cats[0].value : 'feature';

    btn.addEventListener('click', function() { overlay.classList.add('open'); });
    overlay.querySelector('.ff-close').addEventListener('click', function() { overlay.classList.remove('open'); });
    overlay.addEventListener('click', function(e) { if (e.target === overlay) overlay.classList.remove('open'); });

    overlay.querySelectorAll('.ff-cat').forEach(function(cat) {
      cat.addEventListener('click', function() {
        overlay.querySelectorAll('.ff-cat').forEach(function(c) { c.classList.remove('active'); });
        cat.classList.add('active');
        activeCategory = cat.getAttribute('data-cat');
      });
    });

    overlay.querySelector('.ff-submit').addEventListener('click', function() {
      var titleEl = overlay.querySelector('.ff-input');
      var descEl = overlay.querySelector('.ff-textarea');
      var emailEl = overlay.querySelector('input[type=email]');
      var btn = overlay.querySelector('.ff-submit');
      var title = titleEl.value.trim();
      if (!title) return;

      btn.disabled = true;
      btn.textContent = '...';

      fetch('${apiBase}/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          title: title,
          description: descEl.value.trim(),
          category: activeCategory,
          email: emailEl ? emailEl.value.trim() || null : null
        })
      })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (data.error) throw new Error(data.error);
        showToast(t.thanks, false);
        overlay.classList.remove('open');
        titleEl.value = '';
        descEl.value = '';
        if (emailEl) emailEl.value = '';
      })
      .catch(function(err) { showToast(err.message || t.error, true); })
      .finally(function() { btn.disabled = false; btn.textContent = t.submit; });
    });

    function showToast(msg, isError) {
      var toast = document.createElement('div');
      toast.className = 'ff-toast' + (isError ? ' error' : '');
      toast.textContent = msg;
      document.body.appendChild(toast);
      setTimeout(function() { toast.remove(); }, 3000);
    }
  }
})();
`.trim()

  return new NextResponse(js, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'Access-Control-Allow-Origin': '*',
    },
  })
}
