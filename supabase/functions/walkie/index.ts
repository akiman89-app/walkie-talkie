const HTML = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>トランシーバー</title>
<meta name="description" content="ブラウザで動くトランシーバー。同じチャンネルの人と、ボタンを押している間だけ声を送れます。">
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600;700&family=Share+Tech+Mono&family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root{
  /* 深い夜の群青の机の上に置かれた、グラファイトのハンディ無線機。琥珀色のLCDと安全色オレンジのPTT */
  --bg:#172030;
  --body:#2b3038;
  --body-hi:#3b414a;
  --body-lo:#1c2026;
  --lcd:#ffb648;
  --lcd-dim:#8a5f24;
  --lcd-bg:#241a0c;
  --ptt:#ec5a2a;
  --ptt-hi:#ff7a4a;
  --rx:#78d58a;
  --text:#e7e3da;
  --muted:#99a2ae;
  --line:rgba(255,255,255,.08);
  --font-display:'Chakra Petch','Noto Sans JP',system-ui,sans-serif;
  --font-lcd:'Share Tech Mono',ui-monospace,Menlo,monospace;
  --font-body:'Noto Sans JP',system-ui,-apple-system,sans-serif;
  color-scheme:dark;
}
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{
  background:var(--bg);
  background-image:radial-gradient(1200px 600px at 50% -10%,#24334a 0%,var(--bg) 60%);
  color:var(--text);
  font-family:var(--font-body);
  font-size:14px;
  line-height:1.5;
  display:flex;flex-direction:column;
  -webkit-text-size-adjust:100%;
}
.bar{
  display:flex;align-items:center;gap:8px;height:36px;padding:0 12px;padding-top:env(safe-area-inset-top);box-sizing:content-box;
  font-family:var(--font-display);font-size:14px;font-weight:600;letter-spacing:.06em;
  border-bottom:1px solid var(--line);
}
.bar .brand{flex:1;display:flex;align-items:center;gap:8px}
.bar .dot{width:8px;height:8px;border-radius:50%;background:var(--muted)}
.bar .dot.on{background:var(--rx);box-shadow:0 0 8px var(--rx)}
.bar .link{font-family:var(--font-body);font-weight:400;font-size:12px;color:var(--muted);cursor:pointer;background:none;border:0;padding:4px 6px}
.bar .link:hover{color:var(--text)}
.wrap{flex:1;overflow:auto;padding:16px;padding-bottom:calc(16px + env(safe-area-inset-bottom));display:flex;justify-content:center}
.radio{
  width:100%;max-width:400px;align-self:flex-start;
  background:linear-gradient(180deg,var(--body-hi),var(--body) 18%,var(--body) 82%,var(--body-lo));
  border-radius:28px;padding:18px 18px 22px;
  box-shadow:0 30px 60px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08),inset 0 -2px 0 rgba(0,0,0,.4);
  position:relative;
}
.antenna{
  position:absolute;top:-34px;left:34px;width:16px;height:44px;border-radius:8px 8px 2px 2px;
  background:linear-gradient(90deg,#15181c,#3a3f46 45%,#15181c);
}
.top{display:flex;gap:14px;align-items:stretch}
.grille{
  flex:1;height:84px;border-radius:14px;
  background-color:var(--body-lo);
  background-image:radial-gradient(circle at 50% 50%,#0b0d10 1.6px,transparent 1.7px);
  background-size:9px 9px;
  box-shadow:inset 0 2px 6px rgba(0,0,0,.6);
}
.knob{
  width:84px;display:flex;flex-direction:column;gap:6px;align-items:stretch;
}
.btn{
  font-family:var(--font-display);font-weight:600;letter-spacing:.04em;
  background:linear-gradient(180deg,var(--body-hi),var(--body-lo));
  color:var(--text);border:1px solid rgba(0,0,0,.5);border-radius:10px;
  padding:8px 10px;cursor:pointer;font-size:13px;line-height:1.2;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 2px 0 rgba(0,0,0,.4);
  user-select:none;-webkit-user-select:none;touch-action:manipulation;
}
.btn:active{transform:translateY(1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 1px 0 rgba(0,0,0,.4)}
.btn:focus-visible,.ptt:focus-visible,input:focus-visible{outline:2px solid var(--lcd);outline-offset:2px}
.btn.power{flex:1}
.btn.power.on{color:var(--lcd);text-shadow:0 0 8px rgba(255,182,72,.6)}
.lcd{
  margin-top:14px;background:var(--lcd-bg);border-radius:12px;padding:12px 14px;
  font-family:var(--font-lcd);color:var(--lcd);
  box-shadow:inset 0 3px 10px rgba(0,0,0,.7),0 0 0 3px #1a1d22,0 0 0 4px rgba(255,255,255,.06);
  text-shadow:0 0 6px rgba(255,182,72,.45);
  min-height:118px;position:relative;overflow:hidden;
}
.lcd::after{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 1px,transparent 1px 3px);
}
.lcd.off{color:var(--lcd-dim);text-shadow:none;background:#1a1510}
.lcd .row1{display:flex;align-items:baseline;gap:10px}
.lcd .chl{font-size:14px;letter-spacing:.2em}
.lcd .chn{font-size:48px;line-height:1;font-variant-numeric:tabular-nums}
.lcd .bars{margin-left:auto;display:flex;align-items:flex-end;gap:3px;height:28px}
.lcd .bars i{display:block;width:6px;background:currentColor;opacity:.22;border-radius:1px}
.lcd .bars i.on{opacity:1}
.lcd .status{margin-top:8px;font-size:22px;letter-spacing:.12em;line-height:1.1;min-height:1.1em;display:flex;align-items:center;gap:10px}
.lcd .status .blink{width:12px;height:12px;border-radius:50%;background:currentColor;display:none}
.lcd.tx{color:#ff8a5c}
.lcd.rx{color:#9af0a7}
.lcd.tx .status .blink,.lcd.rx .status .blink{display:inline-block;animation:blink 1s steps(2) infinite}
@keyframes blink{50%{opacity:.15}}
.lcd .sub{margin-top:6px;font-size:13px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chrow{display:flex;gap:10px;margin-top:14px;align-items:center}
.chrow .btn{min-width:56px;font-size:16px}
.vol{flex:1;display:flex;align-items:center;gap:8px;font-family:var(--font-display);font-size:12px;color:var(--muted);letter-spacing:.06em}
.vol input{flex:1;accent-color:var(--lcd);min-width:0}
.ptt{
  margin-top:16px;width:100%;height:112px;border-radius:22px;border:0;cursor:pointer;
  font-family:var(--font-display);font-weight:700;font-size:22px;letter-spacing:.08em;color:#fff;
  background:radial-gradient(120% 100% at 50% 0%,var(--ptt-hi),var(--ptt) 55%,#b53f1a);
  box-shadow:0 8px 0 #7d2a10,0 14px 28px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.25);
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;
  transition:transform .05s,box-shadow .05s;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
}
.ptt small{font-size:12px;font-weight:400;opacity:.85;letter-spacing:.1em;font-family:var(--font-body)}
.ptt{position:relative;overflow:hidden}
.ptt .lv{position:absolute;left:14px;right:14px;bottom:10px;height:6px;border-radius:3px;background:rgba(0,0,0,.35);opacity:0;transition:opacity .15s}
.ptt .lv i{display:block;height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#ffe08a,#fff);box-shadow:0 0 8px rgba(255,255,255,.7)}
.ptt.down{
  transform:translateY(9px) scale(.985);
  background:radial-gradient(120% 100% at 50% 0%,#c94a1f,#9e3413 55%,#6e2109);
  box-shadow:0 0 0 #7d2a10,0 3px 8px rgba(0,0,0,.5),inset 0 6px 14px rgba(0,0,0,.55),inset 0 -1px 0 rgba(255,255,255,.08);
  color:#ffd9c7;
}
.ptt.down .lv{opacity:1}
.ptt.down::before{
  content:"";position:absolute;inset:-4px;border-radius:26px;pointer-events:none;
  box-shadow:0 0 0 3px rgba(255,120,70,.9),0 0 24px 6px rgba(255,90,40,.6);
  animation:pulse .9s ease-in-out infinite;
}
@keyframes pulse{50%{box-shadow:0 0 0 3px rgba(255,120,70,.35),0 0 10px 2px rgba(255,90,40,.25)}}
.ptt.down span:first-child{animation:txblink .6s steps(2) infinite}
@keyframes txblink{50%{opacity:.55}}
.radio.txing{box-shadow:0 30px 60px rgba(0,0,0,.45),0 0 0 2px rgba(255,110,60,.5),0 0 40px rgba(255,90,40,.35),inset 0 1px 0 rgba(255,255,255,.08),inset 0 -2px 0 rgba(0,0,0,.4)}
.ptt:disabled{filter:saturate(.3) brightness(.7);cursor:not-allowed}
.panel{margin-top:18px;border-top:1px solid var(--line);padding-top:14px;display:flex;flex-direction:column;gap:12px}
.field{display:flex;align-items:center;gap:10px}
.field label{font-family:var(--font-display);font-size:12px;letter-spacing:.08em;color:var(--muted);min-width:84px}
.field input[type=text]{
  flex:1;min-width:0;background:var(--body-lo);border:1px solid rgba(0,0,0,.5);color:var(--text);
  border-radius:8px;padding:8px 10px;font:inherit;font-family:var(--font-lcd);font-size:15px;letter-spacing:.06em;
}
.toggle{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:13px;cursor:pointer}
.toggle input{accent-color:var(--lcd)}
h2{font-family:var(--font-display);font-size:12px;letter-spacing:.12em;color:var(--muted);margin:0 0 6px;font-weight:600;text-transform:uppercase}
.peers{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.peers li{display:flex;align-items:center;gap:8px;padding:6px 10px;background:var(--body-lo);border-radius:8px;font-family:var(--font-lcd);font-size:14px;letter-spacing:.04em}
.peers li .led{width:8px;height:8px;border-radius:50%;background:#55606d;flex:none}
.peers li.tx .led{background:#ff8a5c;box-shadow:0 0 8px #ff8a5c}
.peers li .tag{margin-left:auto;font-family:var(--font-body);font-size:11px;color:var(--muted)}
.peers .empty{color:var(--muted);font-family:var(--font-body);font-size:13px;padding:4px 0}
.log{list-style:none;margin:0;padding:0;font-family:var(--font-lcd);font-size:13px;color:var(--muted);display:flex;flex-direction:column;gap:2px;max-height:150px;overflow:auto}
.log li{display:flex;gap:10px;white-space:nowrap}
.log li .t{opacity:.7}
.log li .d{min-width:2.2em}
.log li.tx .d{color:#ff8a5c}
.log li.rx .d{color:var(--rx)}
.log li .n{overflow:hidden;text-overflow:ellipsis}
.note{font-size:12px;color:var(--muted);line-height:1.6}
.note b{color:var(--text);font-weight:500}
.msg{font-size:13px;color:#ffcf8a;min-height:1em}
@media (prefers-reduced-motion:reduce){.lcd .status .blink{animation:none}.ptt{transition:none}.ptt.down::before,.ptt.down span:first-child{animation:none}}
@media (max-width:420px){.wrap{padding:12px}.radio{padding:14px 14px 18px;border-radius:22px}.lcd .chn{font-size:42px}}
</style>
</head>
<body>
<header class="bar">
  <span class="brand"><span class="dot" id="connDot"></span>トランシーバー</span>
  <button class="link" id="copyLink" type="button">リンクをコピー</button>
</header>

<div class="wrap">
<main class="radio" aria-label="トランシーバー">
  <div class="antenna" aria-hidden="true"></div>
  <div class="top">
    <div class="grille" aria-hidden="true"></div>
    <div class="knob">
      <button class="btn power" id="powerBtn" type="button" aria-pressed="false">電源</button>
      <button class="btn" id="helpBtn" type="button" aria-expanded="false">使い方</button>
    </div>
  </div>

  <section class="lcd off" id="lcd" aria-live="polite">
    <div class="row1">
      <span class="chl">CH</span>
      <span class="chn" id="chNum">01</span>
      <span class="bars" id="bars" title="同じチャンネルにいる人数">
        <i style="height:8px"></i><i style="height:13px"></i><i style="height:18px"></i><i style="height:23px"></i><i style="height:28px"></i>
      </span>
    </div>
    <div class="status" id="status"><span class="blink"></span><span id="statusText">OFF</span></div>
    <div class="sub" id="sub">電源を入れてください</div>
  </section>

  <div class="chrow">
    <button class="btn" id="chDown" type="button" aria-label="チャンネルを下げる">−</button>
    <button class="btn" id="chUp" type="button" aria-label="チャンネルを上げる">＋</button>
    <div class="vol"><span>VOL</span><input type="range" id="vol" min="0" max="100" value="80" aria-label="音量"></div>
  </div>

  <button class="ptt" id="ptt" type="button">
    <span>押して話す</span><small>PTT ／ スペースキー長押し</small>
    <span class="lv" aria-hidden="true"><i id="lvBar"></i></span>
  </button>

  <div class="panel">
    <div class="msg" id="msg"></div>
    <div class="note" id="diag">通信: 接続中…</div>
    <div class="field">
      <label for="callsign">コールサイン</label>
      <input type="text" id="callsign" maxlength="16" placeholder="例: タカ 1" autocomplete="off" spellcheck="false">
    </div>
    <label class="toggle"><input type="checkbox" id="monitor"> 自分の声を無線機の音で聞く（テスト用・イヤホン推奨）</label>

    <div>
      <h2>このチャンネルにいる人</h2>
      <ul class="peers" id="peers"><li class="empty">電源を入れると表示されます</li></ul>
    </div>

    <div>
      <h2>交信ログ</h2>
      <ul class="log" id="log"></ul>
    </div>

    <div class="note" id="help" hidden>
      <b>使い方</b><br>
      1. 「電源」を押してマイクを許可する。<br>
      2. 話す相手にもこのページを開いてもらい、同じチャンネルに合わせる（1〜16ch）。<br>
      3. 赤いボタンを押している間だけ声が送られる。離すと相手側でロジャービープが鳴る。<br>
      4. 相手が話している間は送信できない（半二重）。順番に話す。<br>
      <br>
      音声は8kHz・μ-lawで送り、受信側で300〜2800Hzの帯域制限と歪みをかけているため、本物の特定小電力トランシーバーに近い音になります。
      このページのリンクを送るだけで、相手もサインインなしで使えます。
    </div>
  </div>
</main>
</div>

<script>
(() => {
'use strict';
const $ = id => document.getElementById(id);
const el = {
  lcd:$('lcd'), chNum:$('chNum'), bars:$('bars'), statusText:$('statusText'), sub:$('sub'),
  power:$('powerBtn'), help:$('helpBtn'), helpBox:$('help'), chUp:$('chUp'), chDown:$('chDown'),
  vol:$('vol'), ptt:$('ptt'), msg:$('msg'), callsign:$('callsign'), monitor:$('monitor'),
  peers:$('peers'), log:$('log'), connDot:$('connDot'), lvBar:$('lvBar'), radio:document.querySelector('.radio'),
};
function buzz(ms){ try { navigator.vibrate && navigator.vibrate(ms); } catch(e){} }
function pressVisual(on){ el.ptt.classList.toggle('down', on); el.radio.classList.toggle('txing', on && txing); if (!on) el.lvBar.style.width = '0%'; }

/* ---------- 状態 ---------- */
const SR = 8000;            // 送信サンプルレート
const CHUNK = 2400;         // 300ms ぶん（μ-law 2400バイト → base64 3200文字、4KiB制限内）
const MAX_CH = 16;
let state = { name:'', ch:1, vol:80, monitor:false, log:[] };
try { const s = JSON.parse(localStorage.getItem('transceiver.v1') || 'null'); if (s) state = Object.assign(state, s); } catch(e){}
state.log = Array.isArray(state.log) ? state.log.slice(-20) : [];

let powered = false;
let ctx = null, mic = null, micSrc = null, proc = null, sink = null;
let txing = false, txStart = 0, txSeq = 0;
let fx = null;              // 受信エフェクトチェーン
let roomStatus = 'init';    // init | online | offline
let lastErr = '';
const rx = new Map();       // peer -> {nextTime, last, name, timer, start}
let rxActive = 0;

function save(){
  try { localStorage.setItem('transceiver.v1', JSON.stringify({name:state.name, ch:state.ch, vol:state.vol, monitor:state.monitor, log:state.log})); } catch(e){}
}
const pad2 = n => String(n).padStart(2,'0');
const clean = s => String(s ?? '').replace(/[\\u0000-\\u001f\\u007f\\u200b-\\u200f\\u2028-\\u202e\\ufeff]/g,'').slice(0,16).trim();
function setMsg(t){ el.msg.textContent = t || ''; }
function nowStr(){ const d = new Date(); return pad2(d.getHours())+':'+pad2(d.getMinutes()); }

function setStatus(kind, text, sub){
  el.lcd.classList.remove('off','tx','rx');
  if (kind === 'off') el.lcd.classList.add('off');
  if (kind === 'tx') el.lcd.classList.add('tx');
  if (kind === 'rx') el.lcd.classList.add('rx');
  el.statusText.textContent = text;
  if (sub !== undefined) el.sub.textContent = sub;
}
function idleStatus(){
  if (!powered) { setStatus('off','OFF','電源を入れてください'); return; }
  if (rxActive > 0) { const n = [...rx.values()].find(r => r.active); setStatus('rx','RX', (n && n.name ? n.name : '名無し') + ' が送信中'); return; }
  if (txing) { setStatus('tx','TX','送信中…  離すと終了'); return; }
  let sub = 'スタンバイ';
  if (roomStatus === 'offline') sub = '通信オフライン：自分の声のテストのみ';
  else if (roomStatus === 'init') sub = '接続中…';
  else { const others = peerCount() - 1; sub = others > 0 ? \`同じチャンネルに \${others} 人\` : 'このチャンネルは自分だけ'; }
  setStatus('on','STANDBY', sub);
}
function busPeers(){
  if (!chan || roomStatus !== 'online') return [];
  const st = chan.presenceState() || {};
  const out = [];
  for (const key of Object.keys(st)) { const p = (st[key] && st[key][0]) || {}; out.push({ peer:key, isMe:key === myId, sameTab:key === myId, guest:false, presence:p }); }
  out.sort((x, y) => (y.isMe - x.isMe));
  return out;
}
function peerCount(){ return Math.max(1, busPeers().length); }
function renderDiag(){
  let t;
  if (roomStatus === 'init') t = '通信: 接続中…（1分ほどかかることがあります）';
  else if (roomStatus === 'offline') t = '通信: なし。サーバーに接続できません。電波の良い場所でページを再読み込みしてください。';
  else t = '通信: OK（' + Math.max(0, peerCount() - 1) + ' 人が同じチャンネル）';
  if (lastErr) t += '  [' + lastErr + ']';
  $('diag').textContent = t;
}
function renderBars(){
  const others = Math.max(0, peerCount() - 1);
  const lit = roomStatus === 'online' ? Math.min(5, others === 0 ? 1 : others + 1) : 0;
  [...el.bars.children].forEach((b, i) => b.classList.toggle('on', i < lit));
}
function addLog(dir, name, ms){
  state.log.push({t:nowStr(), dir, name:clean(name) || '名無し', ms:Math.round(ms)});
  state.log = state.log.slice(-20); save(); renderLog();
}
function renderLog(){
  el.log.replaceChildren(...state.log.slice().reverse().map(e => {
    const li = document.createElement('li'); li.className = e.dir;
    const t = document.createElement('span'); t.className='t'; t.textContent = e.t;
    const d = document.createElement('span'); d.className='d'; d.textContent = e.dir.toUpperCase();
    const n = document.createElement('span'); n.className='n'; n.textContent = \`\${e.name}  \${(e.ms/1000).toFixed(1)}s\`;
    li.append(t, d, n); return li;
  }));
}
function renderPeers(){
  if (!chan || roomStatus !== 'online') { el.peers.replaceChildren(Object.assign(document.createElement('li'), {className:'empty', textContent: roomStatus==='offline' ? '通信オフライン' : '接続中…'})); renderBars(); idleStatus(); renderDiag(); return; }
  const peers = busPeers();
  const items = peers.map(p => {
    const li = document.createElement('li');
    const pr = p.presence || {};
    const name = clean(pr.name) || '名無し';
    if (pr.tx) li.classList.add('tx');
    const led = document.createElement('span'); led.className='led';
    const nm = document.createElement('span'); nm.textContent = name;
    const tag = document.createElement('span'); tag.className='tag';
    tag.textContent = [p.isMe ? 'あなた' : '', pr.tx ? '送信中' : ''].filter(Boolean).join(' · ');
    li.append(led, nm, tag); return li;
  });
  if (!items.length) items.push(Object.assign(document.createElement('li'), {className:'empty', textContent:'接続中…'}));
  el.peers.replaceChildren(...items);
  renderBars(); idleStatus(); renderDiag();
}

/* ---------- μ-law ---------- */
const BIAS = 0x84, CLIP = 32635;
function muEnc(x){
  let s = Math.max(-1, Math.min(1, x)) * 32767 | 0;
  let sign = (s >> 8) & 0x80; if (sign) s = -s; if (s > CLIP) s = CLIP; s += BIAS;
  let exp = 7; for (let m = 0x4000; (s & m) === 0 && exp > 0; exp--, m >>= 1);
  const mant = (s >> (exp + 3)) & 0x0f;
  return ~(sign | (exp << 4) | mant) & 0xff;
}
const muTable = new Float32Array(256);
for (let i = 0; i < 256; i++){ const u = ~i & 0xff; let t = ((u & 0x0f) << 3) + BIAS; t <<= (u & 0x70) >> 4; muTable[i] = ((u & 0x80) ? (BIAS - t) : (t - BIAS)) / 32768; }
function b64(bytes){ let s=''; for (let i=0;i<bytes.length;i+=0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i+0x8000)); return btoa(s); }
function unb64(str){ const s = atob(str); const out = new Uint8Array(s.length); for (let i=0;i<s.length;i++) out[i] = s.charCodeAt(i); return out; }

/* ---------- オーディオ：受信チェーン ---------- */
function buildFx(){
  const input = ctx.createGain();
  const hp = ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value = 320; hp.Q.value = .8;
  const lp = ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value = 2800; lp.Q.value = 1.1;
  const pre = ctx.createGain(); pre.gain.value = 2.2;
  const shaper = ctx.createWaveShaper();
  const curve = new Float32Array(1024); for (let i=0;i<1024;i++){ const x = i/511.5 - 1; curve[i] = Math.tanh(2.6*x) * .9; }
  shaper.curve = curve; shaper.oversample = '2x';
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -28; comp.knee.value = 6; comp.ratio.value = 10; comp.attack.value = .003; comp.release.value = .12;
  const post = ctx.createGain(); post.gain.value = .9;
  const master = ctx.createGain(); master.gain.value = state.vol/100;
  input.connect(hp); hp.connect(lp); lp.connect(pre); pre.connect(shaper); shaper.connect(comp); comp.connect(post); post.connect(master); master.connect(ctx.destination);

  // ノイズ（スケルチ・ヒス）
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = nb.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  const noise = ctx.createBufferSource(); noise.buffer = nb; noise.loop = true;
  const nbp = ctx.createBiquadFilter(); nbp.type='bandpass'; nbp.frequency.value = 1800; nbp.Q.value = .5;
  const ng = ctx.createGain(); ng.gain.value = 0;
  noise.connect(nbp); nbp.connect(ng); ng.connect(master); noise.start();

  const beepG = ctx.createGain(); beepG.gain.value = .25; beepG.connect(master);
  return { input, master, ng, beepG };
}
function tone(freq, t0, dur, gain=1){
  const o = ctx.createOscillator(); o.type='square'; o.frequency.value = freq;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0+.005); g.gain.setValueAtTime(gain, t0+dur-.01); g.gain.linearRampToValueAtTime(0, t0+dur);
  const lp = ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value = 2600;
  o.connect(lp); lp.connect(g); g.connect(fx.beepG); o.start(t0); o.stop(t0+dur+.02);
}
function noiseBurst(t0, level, dur, tail=0.01){
  const g = fx.ng.gain; g.cancelScheduledValues(t0); g.setValueAtTime(g.value, t0);
  g.linearRampToValueAtTime(level, t0+.008); g.setValueAtTime(level, t0+dur); g.linearRampToValueAtTime(tail, t0+dur+.03);
}
function sfxSquelchOpen(){ if (!ctx || !fx) return; const t = ctx.currentTime; noiseBurst(t, .09, .07, .012); }
function sfxRogerBeep(){
  if (!ctx || !fx) return;
  const t = ctx.currentTime + .02;
  noiseBurst(t, .12, .09, 0);
  tone(1850, t+.10, .07); tone(1250, t+.18, .09);
  fx.ng.gain.setTargetAtTime(0, t+.3, .05);
}
function sfxClick(up){ if (!ctx || !fx) return; const t = ctx.currentTime; noiseBurst(t, up ? .05 : .08, .025, 0); if (!up) tone(2200, t, .025, .5); }
function sfxBusy(){ if (!ctx || !fx) return; const t = ctx.currentTime; tone(480, t, .12, .6); tone(480, t+.18, .12, .6); }

/* ---------- 受信再生 ---------- */
function rxEntry(peer){
  let r = rx.get(peer);
  if (!r) { r = { nextTime:0, last:0, name:'', timer:0, active:false, start:0 }; rx.set(peer, r); }
  return r;
}
function rxBegin(peer, name){
  const r = rxEntry(peer);
  if (r.active) { r.name = name || r.name; return; }
  r.active = true; r.name = name || r.name; r.start = performance.now(); r.nextTime = 0;
  rxActive++; sfxSquelchOpen(); idleStatus(); updatePtt();
}
function rxEnd(peer){
  const r = rx.get(peer); if (!r || !r.active) return;
  r.active = false; clearTimeout(r.timer); rxActive = Math.max(0, rxActive-1);
  sfxRogerBeep(); addLog('rx', r.name, performance.now() - r.start);
  idleStatus(); updatePtt();
}
function rxArm(peer){ const r = rxEntry(peer); clearTimeout(r.timer); r.timer = setTimeout(() => rxEnd(peer), 1200); }
function playChunk(peer, bytes){
  if (!ctx || !fx) return;
  const r = rxEntry(peer);
  const n = bytes.length; const buf = ctx.createBuffer(1, n, SR); const d = buf.getChannelData(0);
  for (let i=0;i<n;i++) d[i] = muTable[bytes[i]];
  const src = ctx.createBufferSource(); src.buffer = buf; src.connect(fx.input);
  const now = ctx.currentTime;
  let t = r.nextTime;
  if (t < now + .02) t = now + .18;          // ジッタバッファ
  if (t > now + 1.2) t = now + .18;          // 遅れすぎたらリセット
  src.start(t); r.nextTime = t + n / SR;
}

/* ---------- 送信 ---------- */
let txAcc = new Uint8Array(CHUNK), txFill = 0, rsPos = 0, rsLeft = new Float32Array(0);
function onMicAudio(e){
  if (!txing) return;
  const inp = e.inputBuffer.getChannelData(0);
  let peak = 0; for (let i=0;i<inp.length;i+=4){ const v = Math.abs(inp[i]); if (v > peak) peak = v; }
  const pct = Math.min(100, Math.round(Math.sqrt(peak) * 130));
  el.lvBar.style.width = Math.max(pct, 4) + '%';
  const ratio = ctx.sampleRate / SR;
  const buf = new Float32Array(rsLeft.length + inp.length); buf.set(rsLeft); buf.set(inp, rsLeft.length);
  let pos = rsPos;
  while (pos + ratio <= buf.length){
    const a = Math.floor(pos), b = Math.floor(pos + ratio); let s = 0; for (let i=a;i<b;i++) s += buf[i];
    txAcc[txFill++] = muEnc((s / (b - a)) * 1.6);
    if (txFill === CHUNK) flushTx(false);
    pos += ratio;
  }
  const keep = Math.floor(pos); rsLeft = buf.slice(keep); rsPos = pos - keep;
}
function flushTx(final){
  if (txFill === 0) return;
  const bytes = final ? txAcc.slice(0, txFill) : txAcc;
  const data = { v:1, seq: txSeq++, ch: state.ch, name: state.name, a: b64(bytes) };
  sendTo('audio', data);
  if (state.monitor || roomStatus === 'offline') { const copy = new Uint8Array(bytes); playChunk('me', copy); rxArmSelf(); }
  txAcc = new Uint8Array(CHUNK); txFill = 0;
}
let selfTimer = 0;
function rxArmSelf(){ clearTimeout(selfTimer); selfTimer = setTimeout(() => { if (ctx && fx) sfxRogerBeep(); }, 1300); }
function onEmitError(e){ lastErr = 'send:' + (e && (e.message || e)); renderDiag(); }
function startTx(){
  if (txing) return;
  if (!powered) { setMsg('先に「電源」を押してください。'); return; }
  if (rxActive > 0) { sfxBusy(); buzz([30,40,30]); setMsg('相手が送信中です。終わるまで待ってください。'); return; }
  if (!mic) { setMsg('マイクが使えません。ブラウザでこのページを開き直してください。'); return; }
  txing = true; txStart = performance.now(); txSeq = 0; txFill = 0; rsPos = 0; rsLeft = new Float32Array(0);
  pressVisual(true); buzz(25); sfxClick(false); setMsg(''); updatePtt();
  sendTo('ptt', {v:1, s:'start', name: state.name}); trackMe();
  idleStatus();
}
function stopTx(){
  if (!txing) return;
  txing = false; flushTx(true);
  pressVisual(false); buzz(15); sfxClick(true); updatePtt();
  sendTo('ptt', {v:1, s:'end', name: state.name}); trackMe();
  addLog('tx', state.name || '自分', performance.now() - txStart);
  idleStatus();
}
function updatePtt(){
  const busy = rxActive > 0;
  el.ptt.disabled = !powered;
  el.ptt.firstElementChild.textContent = !powered ? '電源OFF' : busy ? '受信中…' : txing ? '● 送信中' : '押して話す';
}

/* ---------- 電源 ---------- */
async function powerOn(){
  if (powered) return;
  setMsg('');
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    await ctx.resume();
    fx = fx || buildFx();
  } catch(e) { setMsg('この環境では音声を再生できません。'); return; }
  try {
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation:true, noiseSuppression:true, autoGainControl:true } });
    micSrc = ctx.createMediaStreamSource(mic);
    proc = ctx.createScriptProcessor(2048, 1, 1);
    proc.onaudioprocess = onMicAudio;
    sink = ctx.createGain(); sink.gain.value = 0;
    micSrc.connect(proc); proc.connect(sink); sink.connect(ctx.destination);
  } catch(e) {
    mic = null;
    const why = (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) ? 'マイクが許可されませんでした。受信だけできます。ブラウザの設定でこのサイトのマイクを許可してから、再読み込みしてください。'
      : (e && e.name === 'NotFoundError') ? 'マイクが見つかりません。受信だけできます。' : 'マイクを開けませんでした。受信だけできます。';
    setMsg(why);
  }
  powered = true;
  el.power.classList.add('on'); el.power.setAttribute('aria-pressed','true');
  sfxClick(false); const t = ctx.currentTime; tone(1100, t+.05, .06, .5); tone(1500, t+.13, .08, .5);
  idleStatus(); updatePtt(); renderBars();
}
async function powerOff(){
  if (!powered) return;
  if (txing) stopTx();
  powered = false;
  try { mic && mic.getTracks().forEach(t => t.stop()); } catch(e){}
  try { proc && proc.disconnect(); micSrc && micSrc.disconnect(); } catch(e){}
  mic = null; micSrc = null; proc = null;
  el.power.classList.remove('on'); el.power.setAttribute('aria-pressed','false');
  if (ctx) { const t = ctx.currentTime; tone(1500, t, .06, .4); tone(900, t+.08, .1, .4); }
  for (const [peer] of rx) { const r = rx.get(peer); if (r.active) { r.active = false; clearTimeout(r.timer); } } rxActive = 0;
  idleStatus(); updatePtt(); renderBars();
}

/* ---------- 通信（Supabase Realtime で同じチャンネルの人へ配信） ---------- */
const SB_URL = 'https://uiiqdamygvlhwnqbxiqu.supabase.co';
const SB_KEY = 'sb_publishable_wGO8vQ0DN8N5pYc4o2D0BA_VVb_jKBv';
const myId = 'p' + Math.random().toString(36).slice(2, 12);
let sb = null, chan = null;
function setChannelUI(){ el.chNum.textContent = pad2(state.ch); }
function sendTo(event, payload){
  if (!chan || roomStatus !== 'online') return;
  payload.from = myId;
  chan.send({ type:'broadcast', event, payload }).then(r => { if (r !== 'ok') { lastErr = 'send:' + r; renderDiag(); } }).catch(onEmitError);
}
function trackMe(){ if (chan && roomStatus === 'online') chan.track({ name: state.name, tx: txing, t: Date.now() }).catch(()=>{}); }
async function tune(n){
  state.ch = Math.min(MAX_CH, Math.max(1, n)); setChannelUI(); save();
  if (txing) stopTx();
  for (const [peer, r] of rx) { clearTimeout(r.timer); } rx.clear(); rxActive = 0;
  if (!sb) return;
  if (chan) { const old = chan; chan = null; try { await sb.removeChannel(old); } catch(e){} }
  roomStatus = 'init'; lastErr = ''; renderPeers(); idleStatus(); renderDiag();
  const c = sb.channel('walkie-ch-' + pad2(state.ch), { config: { broadcast: { self: false, ack: false }, presence: { key: myId } } });
  chan = c;
  c.on('broadcast', { event: 'ptt' }, ({ payload }) => {
      const d = payload || {}; if (!d.from || d.from === myId || !powered) return;
      if (d.s === 'start') { rxBegin(d.from, clean(d.name)); rxArm(d.from); }
      else if (d.s === 'end') { rxEnd(d.from); }
    })
   .on('broadcast', { event: 'audio' }, ({ payload }) => {
      const d = payload || {}; if (!d.from || d.from === myId) return;
      if (typeof d.a !== 'string' || d.a.length > 4000) return;
      let bytes; try { bytes = unb64(d.a); } catch(e) { return; }
      if (!bytes.length || bytes.length > CHUNK) return;
      if (!powered) return;
      rxBegin(d.from, clean(d.name)); rxArm(d.from);
      playChunk(d.from, bytes);
    })
   .on('presence', { event: 'sync' }, () => renderPeers())
   .subscribe(status => {
      if (c !== chan) return;
      if (status === 'SUBSCRIBED') { roomStatus = 'online'; lastErr = ''; trackMe(); }
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') { roomStatus = 'offline'; lastErr = status; }
      else if (status === 'CLOSED') { roomStatus = 'offline'; }
      el.connDot.classList.toggle('on', roomStatus === 'online');
      renderPeers(); idleStatus(); renderDiag();
    });
}
function connectRoom(){
  try {
    if (!window.supabase) throw new Error('lib');
    sb = window.supabase.createClient(SB_URL, SB_KEY, { realtime: { params: { eventsPerSecond: 20 } } });
  } catch(e) { sb = null; lastErr = 'init:' + (e && e.message); roomStatus = 'offline'; renderPeers(); idleStatus(); renderBars(); renderDiag(); return; }
  tune(state.ch);
}

/* ---------- UI配線 ---------- */
el.power.addEventListener('click', () => powered ? powerOff() : powerOn());
el.help.addEventListener('click', () => { const open = el.helpBox.hidden; el.helpBox.hidden = !open; el.help.setAttribute('aria-expanded', String(open)); });
el.chUp.addEventListener('click', () => { if (ctx) sfxClick(true); tune(state.ch >= MAX_CH ? 1 : state.ch + 1); });
el.chDown.addEventListener('click', () => { if (ctx) sfxClick(true); tune(state.ch <= 1 ? MAX_CH : state.ch - 1); });
el.vol.addEventListener('input', () => { state.vol = +el.vol.value; if (fx) fx.master.gain.setTargetAtTime(state.vol/100, ctx.currentTime, .02); save(); });
el.callsign.addEventListener('input', () => { state.name = clean(el.callsign.value); save(); trackMe(); });
$('copyLink').addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.href.split('#')[0]); setMsg('リンクをコピーしました。相手に送ってください。'); } catch(e) { setMsg('コピーできませんでした。アドレスバーのURLを送ってください。'); } });
el.monitor.addEventListener('change', () => { state.monitor = el.monitor.checked; save(); });

el.ptt.addEventListener('pointerdown', e => { if (e.button !== undefined && e.button !== 0) return; e.preventDefault(); try { el.ptt.setPointerCapture(e.pointerId); } catch(err){} if (!el.ptt.disabled) el.ptt.classList.add('down'); startTx(); });
['pointerup','pointercancel','lostpointercapture'].forEach(ev => el.ptt.addEventListener(ev, () => { stopTx(); el.ptt.classList.remove('down'); }));
window.addEventListener('keyup', e => { if (e.code === 'Space') el.ptt.classList.remove('down'); });
el.ptt.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); if (!el.ptt.disabled) el.ptt.classList.add('down'); startTx(); } });
window.addEventListener('keyup', e => { if (e.code === 'Space') { e.preventDefault(); stopTx(); } });
window.addEventListener('blur', () => stopTx());
document.addEventListener('visibilitychange', () => { if (document.hidden) stopTx(); });

function start(hot){
  if (hot && typeof hot === 'object' && Object.keys(hot).length) state = Object.assign(state, hot);
  el.callsign.value = state.name || ''; el.vol.value = state.vol; el.monitor.checked = !!state.monitor;
  setChannelUI(); renderLog(); idleStatus(); updatePtt(); renderBars(); renderDiag(); save();
  connectRoom();
}
start(null);
})();
</script>
</body>
</html>
`;

Deno.serve((req: Request) => {
  const h = new Headers();
  h.set("Content-Type", "text/html; charset=utf-8");
  h.set("Content-Disposition", "inline");
  h.set("Cache-Control", "no-store");
  if (req.method === "HEAD") return new Response(null, { headers: h });
  return new Response(HTML, { status: 200, headers: h });
});
