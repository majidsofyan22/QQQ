(function(){
  'use strict';
  const root = ()=> document.getElementById('verify-root');
  const esc = s => String(s||'').replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));

  function getQuery(){
    const p = new URLSearchParams(location.search);
    return { lic: p.get('lic') || '' };
  }

  async function loadPlayers(){
    try{
      const snap = await window.dbGet('players');
      if(snap && snap.exists()){
        const val = snap.val();
        if(Array.isArray(val)) return val;
        if(val && typeof val === 'object') return Object.values(val);
      }
    }catch{}
    return JSON.parse(localStorage.getItem('sl_players')||'[]');
  }

  function renderNotFound(lic){
    const el = root(); if(!el) return;
    el.innerHTML = `
      <div class="err">لم يتم العثور على لاعب برقم الرخصة: <b>${esc(lic)}</b></div>
      <div class="verify-card">
        <div class="muted">يمكنك التأكد من كتابة الرقم بشكل صحيح أو إعادة المحاولة لاحقاً.</div>
      </div>`;
  }

  function renderPlayer(p){
    const el = root(); if(!el) return;
    const avatar = p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}">` : '👤';
    el.innerHTML = `
      <div class="verify-card">
        <div class="row">
          <div class="avatar">${avatar}</div>
          <div class="meta">
            <div><b>${esc(p.name)}</b></div>
            <div class="muted">${esc(p.club)} • ${esc(p.category)}</div>
          </div>
        </div>
        <div class="kv">
          <div class="muted">رقم الرخصة</div><div>${esc(p.licenseNumber||'')}</div>
          <div class="muted">تاريخ الميلاد</div><div>${esc(p.birth||'')}</div>
          <div class="muted">النادي</div><div>${esc(p.club||'')}</div>
        </div>
      </div>`;
  }

  async function init(){
    const { lic } = getQuery();
    if(!lic){ renderNotFound(''); return; }
    const list = await loadPlayers();
    const p = (list||[]).find(x => String(x.licenseNumber||'').trim() === String(lic).trim());
    if(!p){ renderNotFound(lic); return; }
    renderPlayer(p);
  }

  document.addEventListener('DOMContentLoaded', init);
})();