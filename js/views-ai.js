/* ============ Views: AI Tutor chat + Speaking dialogues ============ */
window.Views = window.Views || {};

/* ---------------- AI TUTOR ---------------- */
Views.chat = function (el) {
  const s = Store.state;
  const connected = !!s.settings.aiKey;
  const suggestions = ['خطة اليوم', 'إزاي أنطق صح؟', 'كلمات صعبة عندي', 'تقدمي إيه؟', 'اشرحلي المضارع البسيط'];

  el.innerHTML = `
  <div class="page chat-page">
    <div class="page-head">
      <div>
        <h1>🤖 المدرّب الذكي</h1>
        <p class="muted">اسأل عن معنى كلمة، قاعدة، أو اطلب خطة مذاكرة مخصصة — بالعربي.</p>
      </div>
      <div class="chat-head-actions">
        <span class="badge ${connected ? 'badge-green' : 'badge-violet'}">${connected ? '● AI متصل' : '● مدرّب محلي'}</span>
        <button class="btn btn-ghost btn-sm" id="clear-chat" type="button">🗑️ مسح</button>
      </div>
    </div>

    <div class="chat-shell">
      <div class="chat-scroll" id="chat-scroll"></div>
      <div class="chat-suggest" id="chat-suggest">
        ${suggestions.map(x => `<button class="chip-suggest" type="button">${U.esc(x)}</button>`).join('')}
      </div>
      <div class="chat-input-row">
        <textarea id="chat-input" class="chat-input" rows="1" placeholder="اكتب سؤالك هنا... (Enter للإرسال)"></textarea>
        <button class="send-btn" id="chat-send" type="button" title="إرسال">➤</button>
      </div>
      <div class="chat-foot-note">${connected ? 'متصل بمزوّد ذكاء اصطناعي — ردود أقوى وأكثر مرونة.' : 'يعمل بدون إنترنت بمعرفة مدمجة. للردود المفتوحة اربط مفتاح AI من <button class="link-btn" data-route="settings">الإعدادات</button>.'}</div>
    </div>
  </div>`;

  const scroll = el.querySelector('#chat-scroll');
  const input = el.querySelector('#chat-input');
  const sendBtn = el.querySelector('#chat-send');
  const suggest = el.querySelector('#chat-suggest');

  const bubble = (m) => {
    const isUser = m.role === 'user';
    return `<div class="msg-row ${isUser ? 'user' : 'bot'}">
      <div class="msg-avatar">${isUser ? (s.profile.avatar || '🙂') : '🤖'}</div>
      <div class="msg-col">
        <div class="msg ${isUser ? 'msg-user' : 'msg-bot'}">${isUser ? U.esc(m.text) : m.text}</div>
        ${m.note ? `<div class="msg-note">${m.note}</div>` : ''}
        ${m.actions && m.actions.length ? `<div class="msg-actions">${m.actions.map(a => `<button class="btn btn-mini-soft" data-route="${U.esc(a.route)}" type="button">${U.esc(a.label)}</button>`).join('')}</div>` : ''}
      </div>
    </div>`;
  };

  function render() {
    const msgs = s.chat || [];
    if (!msgs.length) {
      scroll.innerHTML = `<div class="chat-welcome">
        <div class="cw-emoji">🤖</div>
        <h3>أهلاً ${U.esc(s.profile.name || 'يا صديقي')}!</h3>
        <p>أنا لينجو، مدرّبك في الإنجليزية. أقدر أشرحلك أي كلمة أو قاعدة، أحلل مستواك، وأجهزلك خطة مذاكرة على مقاسك.</p>
      </div>` + msgs.map(bubble).join('');
    } else {
      scroll.innerHTML = msgs.map(bubble).join('');
    }
    scroll.scrollTop = scroll.scrollHeight;
  }

  function saveChat() {
    if (s.chat.length > 60) s.chat = s.chat.slice(-60);
    Store.save();
  }

  async function send(text) {
    const t = String(text || '').trim();
    if (!t || Views._chatBusy) return;
    Views._chatBusy = true;
    s.chat.push({ role: 'user', text: t, time: Date.now() });
    saveChat(); render();
    input.value = '';
    input.style.height = 'auto';
    sendBtn.disabled = true;
    scroll.insertAdjacentHTML('beforeend', `<div class="msg-row bot" id="typing-row"><div class="msg-avatar">🤖</div><div class="msg msg-bot typing"><span></span><span></span><span></span></div></div>`);
    scroll.scrollTop = scroll.scrollHeight;

    let res;
    try { res = await AI.chat(t); } catch (e) { res = { text: 'حصلت مشكلة مؤقتة — جرّب تاني.', actions: [] }; }
    const typing = el.querySelector('#typing-row'); if (typing) typing.remove();
    s.chat.push({ role: 'assistant', text: res.text, actions: res.actions || [], note: res.note || '', time: Date.now() });
    saveChat(); render();
    Views._chatBusy = false;
    sendBtn.disabled = false;
    input.focus({ preventScroll: true });
  }

  sendBtn.onclick = () => send(input.value);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input.value); }
  });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(120, input.scrollHeight) + 'px';
  });
  suggest.addEventListener('click', (e) => {
    const b = e.target.closest('.chip-suggest');
    if (b) send(b.textContent);
  });
  el.querySelector('#clear-chat').onclick = async () => {
    if (!s.chat.length) return;
    const ok = await UI.confirm('مسح المحادثة؟', 'هتتمسح كل رسائل المدرّب الذكي.', 'امسح', true);
    if (!ok) return;
    s.chat = []; Store.save(); render();
  };
  render();
  setTimeout(() => input.focus({ preventScroll: true }), 80);
};

/* ---------------- SPEAKING DIALOGUES ---------------- */
Views.speak = function (el) {
  const s = Store.state;
  const list = window.DIALOGUES || [];
  const doneCount = Object.keys(s.dialogueBest || {}).length;
  el.innerHTML = `
  <div class="page">
    <div class="page-head">
      <div>
        <h1>🎙️ المحادثات الواقعية</h1>
        <p class="muted">مواقف حقيقية من الحياة. اكتب أو اتكلم بالميكروفون، والمدرّب يرد عليك ويصحح مسارك خطوة بخطوة.</p>
      </div>
      <span class="badge badge-soft">${doneCount} من ${list.length} مكتملة</span>
    </div>
    <div class="dialogue-grid">
      ${list.map(d => {
        const best = s.dialogueBest && s.dialogueBest[d.id];
        return `<div class="dialogue-card" data-dlg="${d.id}" tabindex="0" role="button">
          <div class="dlg-top">
            <div class="dlg-ico">${d.icon}</div>
            <span class="pill">${d.level}</span>
          </div>
          <h3>${U.esc(d.title)}</h3>
          <p>${U.esc(d.desc)}</p>
          <div class="dlg-foot">
            <span class="muted small">${d.steps.length} خطوات • +${d.xp} XP</span>
            ${best != null ? `<span class="pill pill-green">أفضل أداء ${best}%</span>` : '<span class="pill">جديد</span>'}
          </div>
        </div>`;
      }).join('')}
    </div>
    <div class="card tip-card">
      <div class="tip-ico">💡</div>
      <div><b>نصيحة:</b> استخدم الميكروفون 🎙️ حتى لو مش مثالي — التعرف على الصوت بيقيس نطقك ويعطيك فرصة تصحح نفسك. ولو الميكروفون مش متاح، الكتابة بتشتغل بنفس القوة.</div>
    </div>
  </div>`;

  U.qsa('.dialogue-card', el).forEach(c => {
    const go = () => App.navigate('#/speak/' + c.dataset.dlg);
    c.onclick = go;
    c.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
  });
};

Views.speakDetail = function (el, id) {
  const sc = (window.DIALOGUES || []).find(d => d.id === id);
  if (!sc) { el.innerHTML = '<div class="page"><div class="card">المحادثة غير موجودة.</div></div>'; return; }
  const s = Store.state;
  const totalSteps = sc.steps.length;
  let step = 0, passCount = 0, attempts = 0, finished = false, usedMic = false;
  const msgs = [];

  el.innerHTML = `
  <div class="page dialogue-page">
    <div class="page-head">
      <div>
        <a class="btn btn-ghost btn-sm" href="#/speak">→ رجوع</a>
        <h1>${sc.icon} ${U.esc(sc.title)}</h1>
        <p class="muted">${U.esc(sc.desc)}</p>
      </div>
      <div class="dlg-progress"><span id="dlg-step-label">خطوة 1 من ${totalSteps}</span><div class="bar"><div class="bar-fill" id="dlg-bar" style="width:0%"></div></div></div>
    </div>

    <div class="chat-shell dialogue-shell">
      <div class="chat-scroll" id="dlg-scroll"></div>
      <div class="chat-input-row" id="dlg-input-row">
        <button class="mic-round" id="dlg-mic" type="button" title="اتكلم">🎙️</button>
        <input id="dlg-input" class="chat-input" type="text" dir="ltr" lang="en" placeholder="Type your reply in English..." autocomplete="off" />
        <button class="send-btn" id="dlg-send" type="button" title="إرسال">➤</button>
      </div>
      <div class="chat-foot-note" id="dlg-note">${Speech.recognitionSupported() ? '🎙️ اضغط الميكروفون واتكلم، أو اكتب ردك. Enter للإرسال.' : 'الميكروفون مش متاح هنا — اكتب ردك بالإنجليزية.'}</div>
    </div>
  </div>`;

  const scroll = el.querySelector('#dlg-scroll');
  const input = el.querySelector('#dlg-input');
  const sendBtn = el.querySelector('#dlg-send');
  const mic = el.querySelector('#dlg-mic');
  const note = el.querySelector('#dlg-note');
  const stepLabel = el.querySelector('#dlg-step-label');
  const bar = el.querySelector('#dlg-bar');
  if (!Speech.recognitionSupported()) mic.style.display = 'none';

  function renderMsgs() {
    scroll.innerHTML = msgs.map(m => {
      if (m.who === 'bot') {
        return `<div class="msg-row bot"><div class="msg-avatar">${sc.icon}</div><div class="msg-col">
          <div class="msg msg-bot"><div class="en" dir="ltr">${U.esc(m.en)}</div><div class="msg-ar">${U.esc(m.ar)}</div>
          <button class="speaker-mini" data-say="${U.esc(m.en)}" type="button">🔊</button></div>
        </div></div>`;
      }
      if (m.who === 'user') {
        return `<div class="msg-row user"><div class="msg-avatar">${s.profile.avatar || '🙂'}</div><div class="msg-col"><div class="msg msg-user" dir="ltr">${U.esc(m.text)}</div></div></div>`;
      }
      return `<div class="msg-row bot"><div class="msg-avatar">💡</div><div class="msg-col"><div class="msg msg-hint">${m.html}</div></div></div>`;
    }).join('');
    scroll.scrollTop = scroll.scrollHeight;
  }

  function updateProgress() {
    stepLabel.textContent = `خطوة ${Math.min(step + 1, totalSteps)} من ${totalSteps}`;
    bar.style.width = Math.round(step / totalSteps * 100) + '%';
  }

  function botSay() {
    const st = sc.steps[step];
    msgs.push({ who: 'bot', en: st.bot.en, ar: st.bot.ar });
    renderMsgs();
    updateProgress();
    setTimeout(() => Speech.speak(st.bot.en), 250);
  }

  function finish() {
    finished = true;
    const accuracy = Math.round(passCount / totalSteps * 100);
    const xp = Math.max(10, Math.round(sc.xp * (0.5 + 0.5 * accuracy / 100)));
    Store.addXp(xp);
    s.stats.dialogues = (s.stats.dialogues || 0) + 1;
    s.dialogueBest[sc.id] = Math.max(s.dialogueBest[sc.id] || 0, accuracy);
    Store.checkAchievements();
    Store.save();
    bar.style.width = '100%';
    stepLabel.textContent = 'مكتملة ✅';
    el.querySelector('#dlg-input-row').style.display = 'none';
    note.style.display = 'none';
    setTimeout(() => UI.confetti(100), 150);
    Sound.play('complete');
    const box = document.createElement('div');
    box.className = 'card result-inline';
    box.innerHTML = `
      <div class="result-emoji">${accuracy >= 80 ? '🏆' : '🎉'}</div>
      <h3>أكملت محادثة «${U.esc(sc.title)}»</h3>
      <div class="result-stats">
        <div class="rs-item"><b>+${xp}</b><span>XP</span></div>
        <div class="rs-item"><b>${accuracy}%</b><span>دقة الردود</span></div>
        <div class="rs-item"><b>${passCount}/${totalSteps}</b><span>ردود صحيحة</span></div>
      </div>
      <div class="result-actions">
        <a class="btn btn-primary" href="#/speak">محادثة أخرى</a>
        <button class="btn btn-soft" id="retry-dlg" type="button">🔁 إعادة</button>
      </div>`;
    scroll.parentElement.appendChild(box);
    box.querySelector('#retry-dlg').onclick = () => Views.speakDetail(el, id);
  }

  function submit() {
    if (finished) return;
    const text = input.value.trim();
    if (!text) return;
    const st = sc.steps[step];
    msgs.push({ who: 'user', text });
    input.value = '';
    renderMsgs();
    const norm = U.normEn(text);
    const pass = st.any ? norm.length >= 2 : (st.accept || []).some(group => group.every(kw => norm.includes(U.normEn(kw))));
    if (pass) {
      passCount++;
      Sound.play('correct');
      if (usedMic) {
        s.stats.speakingTurns++;
        Store.bumpQuest('speaking', 1);
      }
      usedMic = false;
      attempts = 0;
      if (step >= totalSteps - 1) { setTimeout(finish, 350); return; }
      step++;
      setTimeout(botSay, 450);
    } else {
      attempts++;
      Sound.play('wrong');
      const model = st.model || (st.bot && st.bot.final ? 'Thank you!' : '');
      const hintAr = st.hint || (st.bot && st.bot.final ? 'ردّ بشكر بسيط في الآخر — زي Thank you! أو Thanks a lot.' : '');
      const hint = `<b>ممكن تقول:</b> <span class="en" dir="ltr">${U.esc(model)}</span><br><span class="muted">${U.esc(hintAr)}</span>`;
      msgs.push({ who: 'hint', html: hint });
      if (attempts >= 2) {
        msgs.push({ who: 'hint', html: `<button class="btn btn-mini-soft" id="use-model" type="button">استخدم الجملة النموذجية</button>` });
      }
      renderMsgs();
      const um = el.querySelector('#use-model');
      if (um) um.onclick = () => { input.value = model; input.focus(); um.remove(); };
    }
  }

  sendBtn.onclick = submit;
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  if (mic) mic.onclick = async () => {
    if (finished || Views._dlgListening) return;
    Views._dlgListening = true;
    mic.classList.add('listening');
    note.textContent = '🎙️ جاري الاستماع... اتكلم بالإنجليزية';
    const res = await Speech.listen({ timeout: 9000 });
    Views._dlgListening = false;
    mic.classList.remove('listening');
    if (finished) return;
    if (res.ok && res.transcript) {
      input.value = res.transcript;
      usedMic = true;
      note.textContent = 'سمعتك: ' + res.transcript;
      submit();
    } else if (res.error === 'mic_denied') {
      note.textContent = '❌ محتاج تسمح للميكروفون من إعدادات المتصفح. تقدر تكتب ردك بدلاً من ذلك.';
    } else if (res.error === 'network') {
      note.textContent = '⚠️ خدمة التعرف على الصوت محتاجة إنترنت. اكتب ردك أو استخدم زر 🔊 للاستماع.';
    } else {
      note.textContent = 'ماسمعتش بوضوح — جرّب تاني أو اكتب ردك.';
    }
  };

  botSay();
};
