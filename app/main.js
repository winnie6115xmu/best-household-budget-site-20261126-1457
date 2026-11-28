// HomeLedger views: dashboard, budget, transactions, goals. Hash-routed, no framework.
// Charts are hand-drawn SVG. State lives in data.js's store for the page session.

import { CATEGORIES, store, totalIncome, spentByCategory, totalSpent, categoryName, categoryColor, money } from './data.js';

const app = document.getElementById('app');
let txFilter = 'all';

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function statusPill(spent, budget) {
  const ratio = budget > 0 ? spent / budget : 0;
  if (ratio > 1) return '<span class="pill over">Over</span>';
  if (ratio > 0.85) return '<span class="pill warn">Close</span>';
  return '<span class="pill ok">On track</span>';
}

function donut(spent) {
  const total = Object.values(spent).reduce((s, v) => s + v, 0) || 1;
  const R = 74;
  const C = 2 * Math.PI * R;
  let offset = 0;
  let segs = '';
  for (const c of CATEGORIES) {
    const v = spent[c.id] || 0;
    if (!v) continue;
    const frac = v / total;
    segs += `<circle r="${R}" cx="95" cy="95" fill="none" stroke="${c.color}" stroke-width="26" stroke-dasharray="${(frac * C).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-offset * C).toFixed(1)}" transform="rotate(-90 95 95)"/>`;
    offset += frac;
  }
  return `<svg viewBox="0 0 190 190" width="190" height="190" role="img" aria-label="Spending by category">${segs}<text x="95" y="90" text-anchor="middle" font-size="15" fill="#6b7a88">Spent</text><text x="95" y="114" text-anchor="middle" font-size="21" font-weight="700" fill="#22303c">${money(total)}</text></svg>`;
}

function trendChart() {
  const hist = store.history.map((h) => ({ ...h, spent: h.spent || totalSpent() }));
  const max = Math.max(...hist.map((h) => Math.max(h.income, h.spent))) * 1.08;
  const W = 520;
  const H = 190;
  const base = H - 26;
  const step = W / hist.length;
  const bw = 26;
  let bars = '';
  hist.forEach((h, i) => {
    const x = i * step + step / 2;
    const ih = (h.income / max) * (base - 18);
    const sh = (h.spent / max) * (base - 18);
    bars += `<rect x="${x - bw - 3}" y="${base - ih}" width="${bw}" height="${ih}" rx="4" fill="#2f6f4f"/>`;
    bars += `<rect x="${x + 3}" y="${base - sh}" width="${bw}" height="${sh}" rx="4" fill="#d95f4b"/>`;
    bars += `<text x="${x}" y="${H - 6}" text-anchor="middle" font-size="12" fill="#6b7a88">${h.month}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Income versus spending, last six months">${bars}</svg>
    <div class="legend"><span><span class="dot" style="background:#2f6f4f"></span>Income</span><span><span class="dot" style="background:#d95f4b"></span>Spending</span></div>`;
}

function categoryRows(spent, withBudget) {
  return CATEGORIES.map((c) => {
    const s = spent[c.id] || 0;
    const b = store.budgets[c.id] || 0;
    const pct = b > 0 ? Math.min(100, (s / b) * 100) : 0;
    const barColor = s > b ? '#c0452f' : c.color;
    return `<div style="margin-bottom:12px">
      <div class="row"><span><span class="dot" style="background:${c.color}"></span>${c.name}</span>
      <span class="small muted">${money(s)}${withBudget ? ` of ${money(b)}` : ''}</span></div>
      <div class="bar" style="margin-top:5px"><div style="width:${pct.toFixed(1)}%;background:${barColor}"></div></div>
    </div>`;
  }).join('');
}

function viewDashboard() {
  const income = totalIncome();
  const spent = totalSpent();
  const byCat = spentByCategory();
  const left = income - spent;
  const savingsRate = income > 0 ? Math.max(0, (left / income) * 100) : 0;
  const recent = [...store.transactions].slice(-6).reverse();
  app.innerHTML = `
    <h1>${store.month}</h1>
    <p class="sub">One screen for the whole household: what came in, what went out, what is left.</p>
    <div class="grid">
      <section class="card span4"><div class="kpi-label">Income</div><div class="kpi">${money(income)}</div>
        <div class="small muted">${store.income.map((i) => `${esc(i.label)} ${money(i.amount)}`).join(' · ')}</div></section>
      <section class="card span4"><div class="kpi-label">Spent so far</div><div class="kpi">${money(spent)}</div>
        <div class="small muted">${store.transactions.length} transactions this month</div></section>
      <section class="card span4"><div class="kpi-label">Left to allocate</div>
        <div class="kpi ${left >= 0 ? 'pos' : 'neg'}">${money(left)}</div>
        <div class="small muted">Savings rate so far: ${savingsRate.toFixed(0)}% of income</div></section>
      <section class="card span5"><h2>Where it went</h2>
        <div style="display:flex;justify-content:center">${donut(byCat)}</div>
        <div class="legend">${CATEGORIES.filter((c) => byCat[c.id]).map((c) => `<span><span class="dot" style="background:${c.color}"></span>${c.name} ${money(byCat[c.id])}</span>`).join('')}</div>
      </section>
      <section class="card span7"><h2>Income vs spending</h2>${trendChart()}</section>
      <section class="card span7"><h2>Budget progress</h2>${categoryRows(byCat, true)}</section>
      <section class="card span5"><h2>Latest spending</h2>
        <table><tbody>${recent.map((t) => `<tr><td class="muted">${t.date}</td><td>${esc(t.label)}</td><td style="text-align:right"><b>${money(t.amount)}</b></td></tr>`).join('')}</tbody></table>
        <p class="small muted" style="margin:12px 0 0"><a href="#/transactions">See all transactions →</a></p>
      </section>
    </div>`;
}

function viewBudget() {
  const byCat = spentByCategory();
  const income = totalIncome();
  const planned = Object.values(store.budgets).reduce((s, v) => s + v, 0);
  app.innerHTML = `
    <h1>Monthly budget</h1>
    <p class="sub">Planned ${money(planned)} of ${money(income)} income — ${money(income - planned)} goes to savings and goals. Edit a limit and the page updates.</p>
    <div class="grid"><section class="card span12">
      <table><thead><tr><th>Category</th><th>Spent</th><th>Limit</th><th style="width:34%">Progress</th><th>Status</th></tr></thead>
      <tbody>${CATEGORIES.map((c) => {
        const s = byCat[c.id] || 0;
        const b = store.budgets[c.id] || 0;
        const pct = b > 0 ? Math.min(100, (s / b) * 100) : 0;
        return `<tr>
          <td><span class="dot" style="background:${c.color}"></span>${c.name}</td>
          <td><b>${money(s)}</b></td>
          <td><input type="number" min="0" step="10" value="${b}" data-budget="${c.id}" style="width:110px;padding:6px 8px"></td>
          <td><div class="bar"><div style="width:${pct.toFixed(1)}%;background:${s > b ? '#c0452f' : c.color}"></div></div></td>
          <td>${statusPill(s, b)}</td></tr>`;
      }).join('')}</tbody></table>
    </section></div>`;
  app.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const v = Number(input.value);
      if (Number.isFinite(v) && v >= 0) store.budgets[input.dataset.budget] = v;
      viewBudget();
    });
  });
}

function viewTransactions() {
  const list = store.transactions.filter((t) => txFilter === 'all' || t.category === txFilter);
  const total = list.reduce((s, t) => s + t.amount, 0);
  app.innerHTML = `
    <h1>Transactions</h1>
    <p class="sub">${list.length} shown · ${money(total)} total. Add one and every view updates.</p>
    <div class="grid"><section class="card span12">
      <form class="add" id="addTx">
        <input name="label" required placeholder="What was it? e.g. Groceries — market" aria-label="Description">
        <select name="category" aria-label="Category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
        <input name="amount" required type="number" min="1" step="1" placeholder="$" aria-label="Amount">
        <button type="submit">Add</button>
      </form>
      <div class="filterbar">
        <button data-filter="all" class="${txFilter === 'all' ? 'on' : ''}">All</button>
        ${CATEGORIES.map((c) => `<button data-filter="${c.id}" class="${txFilter === c.id ? 'on' : ''}">${c.name}</button>`).join('')}
      </div>
      <table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th style="text-align:right">Amount</th></tr></thead>
      <tbody>${[...list].reverse().map((t) => `<tr><td class="muted">${t.date}</td><td>${esc(t.label)}</td>
        <td><span class="dot" style="background:${categoryColor(t.category)}"></span>${categoryName(t.category)}</td>
        <td style="text-align:right"><b>${money(t.amount)}</b></td></tr>`).join('')}</tbody></table>
    </section></div>`;
  document.getElementById('addTx').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const amount = Number(f.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    store.transactions.push({ date: 'Nov 25', label: String(f.get('label')).slice(0, 60), category: String(f.get('category')), amount });
    viewTransactions();
  });
  app.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => { txFilter = b.dataset.filter; viewTransactions(); }));
}

function viewGoals() {
  const totalSaved = store.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = store.goals.reduce((s, g) => s + g.target, 0);
  app.innerHTML = `
    <h1>Savings goals</h1>
    <p class="sub">${money(totalSaved)} saved of ${money(totalTarget)} across ${store.goals.length} goals. Add to a goal and watch it move.</p>
    <div class="grid">
      <section class="card span7"><h2>Goals</h2>
        ${store.goals.map((g, i) => {
          const pct = Math.min(100, (g.saved / g.target) * 100);
          return `<div class="goal">
            <div class="row"><b>${esc(g.name)}</b><span class="small muted">${money(g.saved)} of ${money(g.target)} · ${pct.toFixed(0)}%</span></div>
            <div class="bar" style="margin:6px 0"><div style="width:${pct.toFixed(1)}%;background:#2f6f4f"></div></div>
            <div class="row"><span class="small muted">${esc(g.note)}</span>
            <span><input type="number" min="1" step="10" placeholder="$ add" data-goal-input="${i}" style="width:96px;padding:6px 8px">
            <button data-goal-add="${i}">Add</button></span></div>
          </div>`;
        }).join('')}
      </section>
      <section class="card span5"><h2>How the month funds them</h2>
        <p class="small muted" style="margin-top:0">Income ${money(totalIncome())} − planned spending ${money(Object.values(store.budgets).reduce((s, v) => s + v, 0))} leaves ${money(totalIncome() - Object.values(store.budgets).reduce((s, v) => s + v, 0))} a month for goals. At that pace:</p>
        <table><tbody>${store.goals.map((g) => {
          const left = Math.max(0, g.target - g.saved);
          const months = left === 0 ? 'done' : `${Math.max(1, Math.ceil(left / Math.max(1, (totalIncome() - Object.values(store.budgets).reduce((s, v) => s + v, 0)) / store.goals.length)))} mo`;
          return `<tr><td>${esc(g.name)}</td><td style="text-align:right" class="muted">${left === 0 ? 'funded' : money(left) + ' to go'}</td><td style="text-align:right"><b>${months}</b></td></tr>`;
        }).join('')}</tbody></table>
      </section>
    </div>`;
  app.querySelectorAll('[data-goal-add]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.goalAdd);
    const input = app.querySelector(`[data-goal-input="${i}"]`);
    const v = Number(input.value);
    if (Number.isFinite(v) && v > 0) store.goals[i].saved = Math.min(store.goals[i].target, store.goals[i].saved + v);
    viewGoals();
  }));
}

const routes = { '': viewDashboard, '/': viewDashboard, '/budget': viewBudget, '/transactions': viewTransactions, '/goals': viewGoals };

function render() {
  const path = location.hash.replace(/^#/, '') || '/';
  (routes[path] || viewDashboard)();
  document.querySelectorAll('.tabs a').forEach((a) => {
    const route = a.getAttribute('href').replace(/^#/, '') || '/';
    a.classList.toggle('active', route === path);
  });
  window.scrollTo(0, 0);
}

addEventListener('hashchange', render);
render();
