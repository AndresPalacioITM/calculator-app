// ─── Estado ───────────────────────────────────────────────────────────
const state = {
  currentValue: '0',
  previousValue: null,
  operation: null,
  shouldResetDisplay: false,
  justEvaluated: false,
};

const displayEl = document.getElementById('display');

// ─── Helpers ──────────────────────────────────────────────────────────
function updateDisplay() {
  const text = state.currentValue;
  if (text.length > 14) {
    const num = parseFloat(text);
    displayEl.textContent = Number.isFinite(num)
      ? num.toExponential(6)
      : 'Error';
  } else {
    displayEl.textContent = text;
  }
}

function formatNumber(str) {
  if (str === 'Error' || str === 'Infinity' || str === '-Infinity') return str;

  // mantener el punto decimal visible si el usuario lo escribió
  const parts = str.split('.');
  const integer = parts[0];
  const decimal = parts.length > 1 ? '.' + parts[1] : '';

  // si es muy largo, lo pasamos a notación científica
  if (integer.replace('-', '').length > 15) {
    const num = parseFloat(str);
    if (Number.isFinite(num)) return num.toExponential(6);
    return 'Error';
  }

  return str;
}

// ─── Input ────────────────────────────────────────────────────────────
function inputDigit(digit) {
  if (state.justEvaluated && !state.operation) {
    state.currentValue = '0';
    state.previousValue = null;
    state.justEvaluated = false;
  }

  if (state.shouldResetDisplay) {
    state.currentValue = '0';
    state.shouldResetDisplay = false;
  }

  if (state.currentValue === '0' && digit !== '.') {
    state.currentValue = digit;
  } else {
    // evitar más de 15 dígitos
    const clean = state.currentValue.replace('.', '').replace('-', '');
    if (clean.length >= 15) return;
    state.currentValue += digit;
  }

  updateDisplay();
}

function inputDecimal() {
  if (state.justEvaluated && !state.operation) {
    state.currentValue = '0.';
    state.previousValue = null;
    state.justEvaluated = false;
    state.shouldResetDisplay = false;
    updateDisplay();
    return;
  }

  if (state.shouldResetDisplay) {
    state.currentValue = '0';
    state.shouldResetDisplay = false;
  }

  if (!state.currentValue.includes('.')) {
    state.currentValue += '.';
  }

  updateDisplay();
}

// ─── Operaciones ──────────────────────────────────────────────────────
function setOperation(op) {
  const current = parseFloat(state.currentValue);

  if (state.operation && !state.shouldResetDisplay) {
    // encadenar operaciones
    const result = compute(state.previousValue, current, state.operation);
    state.currentValue = formatNumber(String(result));
    updateDisplay();
    state.previousValue = result;
  } else {
    state.previousValue = current;
  }

  state.operation = op;
  state.shouldResetDisplay = true;
  state.justEvaluated = false;
  highlightOperator(op);
}

function compute(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b !== 0 ? a / b : 'Error';
    case '%': return a % b;
    default: return b;
  }
}

function evaluate() {
  if (!state.operation) return;

  const current = parseFloat(state.currentValue);
  const previous = state.previousValue;

  if (previous === null) return;

  const result = compute(previous, current, state.operation);
  state.currentValue = formatNumber(String(result));
  updateDisplay();

  state.previousValue = null;
  state.operation = null;
  state.shouldResetDisplay = true;
  state.justEvaluated = true;
  clearOperatorHighlight();
}

// ─── Funciones especiales ─────────────────────────────────────────────
function clearAll() {
  state.currentValue = '0';
  state.previousValue = null;
  state.operation = null;
  state.shouldResetDisplay = false;
  state.justEvaluated = false;
  updateDisplay();
  clearOperatorHighlight();
}

function backspace() {
  if (state.shouldResetDisplay || state.justEvaluated) return;
  if (state.currentValue.length <= 1) {
    state.currentValue = '0';
  } else {
    state.currentValue = state.currentValue.slice(0, -1);
  }
  updateDisplay();
}

function percentage() {
  const current = parseFloat(state.currentValue);
  if (isNaN(current)) return;
  state.currentValue = formatNumber(String(current / 100));
  updateDisplay();
}

// ─── UI Helpers ───────────────────────────────────────────────────────
function clearOperatorHighlight() {
  document.querySelectorAll('.operator').forEach(b => b.classList.remove('active'));
}

function highlightOperator(op) {
  clearOperatorHighlight();
  document.querySelectorAll('.operator').forEach(b => {
    if (b.dataset.value === op) b.classList.add('active');
  });
}

// ─── Event Listeners ─────────────────────────────────────────────────
document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const value = btn.dataset.value;

  if (btn.classList.contains('number')) {
    if (value === '.') {
      inputDecimal();
    } else {
      inputDigit(value);
    }
    return;
  }

  if (btn.classList.contains('function')) {
    if (value === 'C') clearAll();
    else if (value === '⌫') backspace();
    else if (value === '%') percentage();
    return;
  }

  if (btn.classList.contains('equals')) {
    evaluate();
    return;
  }

  if (btn.classList.contains('operator')) {
    setOperation(value);
    return;
  }
});

// ─── Teclado ──────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') {
    inputDigit(e.key);
    return;
  }
  if (e.key === '.') {
    inputDecimal();
    return;
  }
  if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    evaluate();
    return;
  }
  if (e.key === 'Backspace') {
    backspace();
    return;
  }
  if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
    clearAll();
    return;
  }
  if (e.key === '%') {
    percentage();
    return;
  }

  const opMap = { '+': '+', '-': '-', '*': '×', '/': '÷' };
  if (opMap[e.key]) {
    setOperation(opMap[e.key]);
    return;
  }
});
