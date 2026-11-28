// HomeLedger sample data: one fictional household, November 2026.
// All figures in dollars. The store is in-memory: edits live for the page session.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#4a6fa5' },
  { id: 'groceries', name: 'Groceries', color: '#58a05c' },
  { id: 'transport', name: 'Transport', color: '#e0a458' },
  { id: 'utilities', name: 'Utilities', color: '#7d8aa0' },
  { id: 'school', name: 'School & Kids', color: '#c46a9e' },
  { id: 'health', name: 'Health', color: '#d95f4b' },
  { id: 'fun', name: 'Eating Out & Fun', color: '#8a6fd6' },
  { id: 'other', name: 'Other', color: '#9aa38f' },
];

export const store = {
  month: 'November 2026',
  income: [
    { label: 'Salary (A.)', amount: 3850 },
    { label: 'Salary (B.)', amount: 2640 },
    { label: 'Side tutoring', amount: 320 },
  ],
  budgets: {
    housing: 1650,
    groceries: 720,
    transport: 340,
    utilities: 260,
    school: 480,
    health: 200,
    fun: 300,
    other: 150,
  },
  transactions: [
    { date: 'Nov 1', label: 'Rent', category: 'housing', amount: 1600 },
    { date: 'Nov 2', label: 'Market groceries', category: 'groceries', amount: 142 },
    { date: 'Nov 3', label: 'Bus passes (×2)', category: 'transport', amount: 96 },
    { date: 'Nov 4', label: 'Electricity bill', category: 'utilities', amount: 88 },
    { date: 'Nov 5', label: 'School lunch top-up', category: 'school', amount: 60 },
    { date: 'Nov 6', label: 'Groceries — weekly shop', category: 'groceries', amount: 168 },
    { date: 'Nov 7', label: 'Pharmacy', category: 'health', amount: 34 },
    { date: 'Nov 8', label: 'Pizza night', category: 'fun', amount: 52 },
    { date: 'Nov 9', label: 'Fuel', category: 'transport', amount: 74 },
    { date: 'Nov 10', label: 'Water bill', category: 'utilities', amount: 41 },
    { date: 'Nov 11', label: 'Groceries — market', category: 'groceries', amount: 121 },
    { date: 'Nov 12', label: 'Textbooks', category: 'school', amount: 96 },
    { date: 'Nov 13', label: 'Internet', category: 'utilities', amount: 55 },
    { date: 'Nov 14', label: 'Groceries — weekly shop', category: 'groceries', amount: 174 },
    { date: 'Nov 15', label: 'Cinema tickets', category: 'fun', amount: 38 },
    { date: 'Nov 16', label: 'Car service deposit', category: 'transport', amount: 120 },
    { date: 'Nov 17', label: 'Dentist check-up', category: 'health', amount: 85 },
    { date: 'Nov 18', label: 'School trip fee', category: 'school', amount: 45 },
    { date: 'Nov 19', label: 'Groceries — market', category: 'groceries', amount: 98 },
    { date: 'Nov 20', label: 'Phone plans', category: 'utilities', amount: 64 },
    { date: 'Nov 21', label: 'Birthday gift', category: 'other', amount: 40 },
    { date: 'Nov 22', label: 'Groceries — weekly shop', category: 'groceries', amount: 156 },
    { date: 'Nov 23', label: 'Bus pass top-up', category: 'transport', amount: 30 },
    { date: 'Nov 24', label: 'Family dinner out', category: 'fun', amount: 92 },
  ],
  goals: [
    { name: 'Emergency fund', saved: 4200, target: 6000, note: '3 months of essentials' },
    { name: 'Spring holiday', saved: 1150, target: 2400, note: 'Flights + 5 nights' },
    { name: 'New washing machine', saved: 380, target: 650, note: 'Replace before it fails' },
    { name: 'Kids\u2019 laptops', saved: 900, target: 1400, note: 'Two refurbished machines' },
  ],
  // Last six months: income vs spending, for the trend chart.
  history: [
    { month: 'Jun', income: 6720, spent: 5980 },
    { month: 'Jul', income: 6720, spent: 6340 },
    { month: 'Aug', income: 6810, spent: 6120 },
    { month: 'Sep', income: 6810, spent: 5890 },
    { month: 'Oct', income: 6810, spent: 6050 },
    { month: 'Nov', income: 6810, spent: 0 }, // filled from transactions
  ],
};

export function totalIncome() {
  return store.income.reduce((s, i) => s + i.amount, 0);
}

export function spentByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of store.transactions) out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}

export function totalSpent() {
  return store.transactions.reduce((s, t) => s + t.amount, 0);
}

export function categoryName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : id;
}

export function categoryColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : '#999';
}

export function money(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}
