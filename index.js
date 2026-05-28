// ===== CALCULATOR STATE =====
let expr = '';
let mem = 0;
let hasMem = false;
let history = [];
let people = 1;
let tipPct = 15;

const disp = document.getElementById('disp');
const exprEl = document.getElementById('expr');
const memInd = document.getElementById('memInd');

// ===== RIPPLE EFFECT =====
document.querySelectorAll('.btn').forEach(b => {
  b.addEventListener('click', e => rippleEffect(e.currentTarget));
});

function rippleEffect(btn) {
  const r = document.createElement('span');
  r.className = 'btn-ripple';
  const sz = Math.max(btn.offsetWidth, btn.offsetHeight);
  r.style.cssText = `width:${sz}px;height:${sz}px;left:${btn.offsetWidth / 2 - sz / 2}px;top:${btn.offsetHeight / 2 - sz / 2}px`;
  btn.appendChild(r);
  setTimeout(() => r.remove(), 400);
}

// ===== DISPLAY =====
function setDisplay(val) {
  let s = String(val);
  if (s.length > 12) s = parseFloat(val).toPrecision(8);
  disp.textContent = s;
  disp.classList.add('pulse');
  setTimeout(() => disp.classList.remove('pulse'), 150);
}

// ===== CALCULATOR LOGIC =====
function appendCalc(v) {
  if (expr === 'Error') expr = '';
  const ops = ['+', '-', '*', '/', '**', '%'];
  const lastIsOp = expr.length && ops.includes(expr.slice(-1));
  if (ops.includes(v) && lastIsOp) expr = expr.slice(0, -1);
  expr += v;
  const display = expr.replace(/\*\*/g, '^').replace(/\*/g, '×').replace(/\//g, '÷');
  setDisplay(display);
  exprEl.textContent = '';
}

function calculate() {
  if (!expr || expr === 'Error') return;
  try {
    const exprClean = expr.replace(/×/g, '*').replace(/÷/g, '/');
    const result = Function('"use strict";return(' + exprClean + ')')();
    const rounded = parseFloat(result.toFixed(10));
    addToHistory(expr, rounded);
    exprEl.textContent = expr.replace(/\*\*/g, '^').replace(/\*/g, '×').replace(/\//g, '÷') + ' =';
    setDisplay(rounded);
    expr = String(rounded);
  } catch {
    setDisplay('Error');
    expr = 'Error';
  }
}

function clearCalc() {
  expr = '';
  setDisplay('0');
  exprEl.textContent = '';
}

function backspace() {
  if (expr === 'Error') { expr = ''; setDisplay('0'); return; }
  expr = expr.slice(0, -1);
  const d = expr.replace(/\*\*/g, '^').replace(/\*/g, '×').replace(/\//g, '÷');
  setDisplay(d || '0');
}

function toggleSign() {
  if (!expr || expr === 'Error') return;
  try {
    const v = Function('"use strict";return(' + expr + ')')();
    const neg = v * -1;
    expr = String(neg);
    setDisplay(neg);
  } catch {}
}

function sciOp(op) {
  if (!expr || expr === 'Error') return;
  try {
    const v = Function('"use strict";return(' + expr + ')')();
    let r;
    if (op === 'sin') r = Math.sin(v * Math.PI / 180);
    else if (op === 'cos') r = Math.cos(v * Math.PI / 180);
    else if (op === 'tan') r = Math.tan(v * Math.PI / 180);
    else if (op === 'sqrt') r = Math.sqrt(v);
    else if (op === 'log') r = Math.log10(v);
    else if (op === 'ln') r = Math.log(v);
    r = parseFloat(r.toFixed(10));
    addToHistory(op + '(' + v + ')', r);
    exprEl.textContent = op + '(' + v + ') =';
    setDisplay(r);
    expr = String(r);
  } catch { setDisplay('Error'); }
}

function memOp(op) {
  if (op === 'MS') {
    try {
      mem = Function('"use strict";return(' + expr + ')')();
      hasMem = true;
      memInd.classList.add('show');
    } catch {}
  } else if (op === 'MR' && hasMem) {
    expr = String(mem);
    setDisplay(mem);
  } else if (op === 'MC') {
    mem = 0;
    hasMem = false;
    memInd.classList.remove('show');
  }
}

// ===== HISTORY =====
function addToHistory(e, r) {
  const displayExpr = e.replace(/\*\*/g, '^').replace(/\*/g, '×').replace(/\//g, '÷');
  history.unshift({ expr: displayExpr, result: r, time: new Date().toLocaleTimeString() });
  if (history.length > 50) history.pop();
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById('histList');
  const empty = document.getElementById('histEmpty');
  if (!history.length) {
    if (empty) empty.style.display = 'block';
    list.innerHTML = '<div class="hist-empty" id="histEmpty">No calculations yet</div>';
    return;
  }
  list.innerHTML = '';
  history.forEach(h => {
    const el = document.createElement('div');
    el.className = 'hist-item';
    el.innerHTML = `
      <div>
        <div class="hist-expr">${h.expr}</div>
        <div class="hist-time">${h.time}</div>
      </div>
      <div class="hist-result">${h.result}</div>
    `;
    el.onclick = () => {
      expr = String(h.result);
      setDisplay(h.result);
      switchTab('calc');
    };
    list.appendChild(el);
  });
}

function clearHistory() {
  history = [];
  renderHistory();
}

// ===== CURRENCY =====
const rates = {
  USD: 1, EUR: 0.92, GBP: 0.79, JPY: 149.5,
  PKR: 278.5, AED: 3.67, CAD: 1.36, AUD: 1.54,
  CHF: 0.88, CNY: 7.24, INR: 83.1, SAR: 3.75
};

const changes = {
  EUR: '+0.12%', GBP: '-0.08%', JPY: '+0.31%',
  PKR: '-0.45%', AED: '0.00%'
};

function convertCurrency() {
  const amt = parseFloat(document.getElementById('fromAmt').value) || 0;
  const from = document.getElementById('fromCur').value;
  const to = document.getElementById('toCur').value;
  const result = (amt / rates[from]) * rates[to];
  document.getElementById('toAmt').value = result.toFixed(4);
}

function swapCurrency() {
  const fc = document.getElementById('fromCur');
  const tc = document.getElementById('toCur');
  const fa = document.getElementById('fromAmt');
  const ta = document.getElementById('toAmt');
  [fc.value, tc.value] = [tc.value, fc.value];
  fa.value = ta.value || 1;
  convertCurrency();
}

function renderQuickRates() {
  const pairs = [['EUR','USD'],['GBP','USD'],['USD','PKR'],['AED','USD'],['USD','JPY'],['EUR','GBP']];
  const qr = document.getElementById('quickRates');
  qr.innerHTML = pairs.map(([a, b]) => {
    const rate = ((1 / rates[a]) * rates[b]).toFixed(4);
    const chg = changes[a] || '+0.05%';
    const isUp = chg.startsWith('+');
    return `
      <div class="rate-card" onclick="setQuickPair('${a}','${b}')">
        <div class="pair">${a}/${b}</div>
        <div class="rate-val">${rate}</div>
        <div class="chg ${isUp ? 'up' : 'dn'}">${chg}</div>
      </div>
    `;
  }).join('');
}

function setQuickPair(a, b) {
  document.getElementById('fromCur').value = a;
  document.getElementById('toCur').value = b;
  document.getElementById('fromAmt').value = 1;
  convertCurrency();
}

// ===== TIP CALCULATOR =====
function setTip(v, btn) {
  document.querySelectorAll('.tip-pct').forEach(b => b.classList.remove('sel'));
  if (btn) btn.classList.add('sel');
  const ci = document.getElementById('customTip');
  if (v === 'custom') {
    ci.style.display = 'block';
    tipPct = parseFloat(ci.value) || 0;
  } else {
    ci.style.display = 'none';
    tipPct = v;
  }
  calcTip();
}

function changePeople(d) {
  people = Math.max(1, people + d);
  document.getElementById('pplCount').textContent = people;
  calcTip();
}

function calcTip() {
  const bill = parseFloat(document.getElementById('billAmt').value) || 0;
  const ct = document.getElementById('customTip');
  if (ct.style.display !== 'none') tipPct = parseFloat(ct.value) || 0;
  const tip = bill * tipPct / 100;
  const total = bill + tip;
  const per = total / people;
  document.getElementById('tipAmt').textContent = '$' + tip.toFixed(2);
  document.getElementById('totalAmt').textContent = '$' + total.toFixed(2);
  document.getElementById('perPerson').textContent = '$' + per.toFixed(2);
}

// ===== TABS =====
function switchTab(t) {
  const tabs = ['calc', 'history', 'currency', 'tip'];
  document.querySelectorAll('.tab').forEach((b, i) => {
    b.classList.toggle('active', tabs[i] === t);
  });
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById('panel-' + t).classList.add('active');
}

// ===== KEYBOARD SUPPORT =====
document.addEventListener('keydown', e => {
  if (['0','1','2','3','4','5','6','7','8','9'].includes(e.key)) appendCalc(e.key);
  else if (e.key === '+') appendCalc('+');
  else if (e.key === '-') appendCalc('-');
  else if (e.key === '*') appendCalc('*');
  else if (e.key === '/') { e.preventDefault(); appendCalc('/'); }
  else if (e.key === '.') appendCalc('.');
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Backspace') backspace();
  else if (e.key === 'Escape') clearCalc();
});

// ===== INIT =====
renderQuickRates();
convertCurrency();
