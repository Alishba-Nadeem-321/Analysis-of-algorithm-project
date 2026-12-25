'use strict';

const $ = id => document.getElementById(id);
const names = ['Baqi','Tariq','Pervaiz','Asif','Rizwana','Naveed','Khwaja','Hamilton','Tirmizi','Lorentz','Ali','Firdus','Sarfraz','Chohan','Amin','Elizabeth','Irum','Daud','Kafeel','Noorani','Aurangzeb','Faisal','Zahid','Jalal','Salam','Fouz','Hamilton'];
const lines = [
    'HOARE-PARTITION(A, p, q)',
    '1. x ← A[p]',
    '2. i ← p - 1',
    '3. j ← q + 1',
    '4. while TRUE',
    '5.   repeat j ← j - 1',
    '6.   until A[j] ≤ x',
    '7.   repeat i ← i + 1',
    '8.   until A[i] ≥ x',
    '9.   if i < j',
    '10.    exchange A[i] ↔ A[j]',
    '11.  else return j'
];
let a = [], original = [], type = 'string', speed = 450;
let timer = null, iterator = null, running = false, paused = false;
let i = -1, j = -1, line = 0, swaps = 0, comparisons = 0;
let active = [], swapping = [], done = new Set(), pivot = null;

function status(message) { $('status').textContent = 'STATUS: ' + message; }
function stop() {
    clearTimeout(timer);
    iterator = null;
    running = false;
    paused = false;
    $('start').textContent = 'START';
}
function render() {
    const container = $('array');
    container.replaceChildren();
    a.forEach((value, index) => {
        const cell = document.createElement('div');
        cell.className = 'cell';
        if (done.has(index)) cell.classList.add('done');
        if (active.includes(index)) cell.classList.add('active');
        if (swapping.includes(index)) cell.classList.add('swap');
        const label = document.createElement('div');
        label.className = 'idx';
        label.textContent = `A[${index + 1}]`;
        const val = document.createElement('div');
        val.className = 'val';
        val.textContent = value;
        cell.append(label, val);
        if (index === i || index === j) {
            const pointer = document.createElement('div');
            pointer.className = 'pointer' + (index === j ? ' j' : '');
            pointer.textContent = index === i && index === j ? 'i,j ↓' : index === i ? 'i ↓' : 'j ↓';
            cell.append(pointer);
        }
        container.append(cell);
    });
    $('ival').textContent = i < 0 ? '—' : i + 1;
    $('jval').textContent = j < 0 ? '—' : j + 1;
    $('code').replaceChildren(...lines.map((s, n) => {
        const row = document.createElement('div');
        row.textContent = s;
        if (n === line && line !== 0) row.className = 'current';
        return row;
    }));
    $('log').textContent = original.map((v, n) => `A[${n + 1}]=${v}`).join('\n');
    $('counts').textContent = `Comparisons: ${comparisons} | Swaps: ${swaps}`;
    $('insert').disabled = running;
    document.querySelectorAll('[name=type]').forEach(el => el.disabled = running);
    $('key').disabled = running;
    $('start').disabled = false;
}
function defaults() {
    if (type === 'string') return [...names];
    if (type === 'integer') return [22,95,75,93,92,57,74,87,66,36,9,60,47,54,19,1,6,32,26,45,3,7];
    return [2.2,9.5,7.5,9.3,9.2,5.7,7.4,8.7,6.6,3.6,0.9,6.0,4.7,5.4,1.9,1.0];
}
function reset(clear = false) {
    stop();
    a = clear ? [] : defaults();
    original = [...a];
    i = j = -1; line = swaps = comparisons = 0;
    active = []; swapping = []; done = new Set(); pivot = null;
    status(clear ? 'Array cleared. Insert keys.' : 'Ready');
    render();
}
function step(n, message, indices = [], swap = []) {
    line = n; active = indices; swapping = swap;
    status(message);
}
function less(x, y) {
    if (type === 'string') return String(x) < String(y);
    return x < y;
}
// Hoare partition returns a split index, not a final pivot position.
function* partition(lo, hi) {
    pivot = a[lo];
    i = lo - 1; j = hi + 1;
    step(1, `Pivot = ${pivot}`, [lo]); yield;
    step(2, 'Initialize i'); yield;
    step(3, 'Initialize j'); yield;
    while (true) {
        do {
            j--;
            comparisons++;
            step(5, `Move j to ${j + 1}`, [j]); yield;
            step(6, `Check A[j] ≤ ${pivot}`, [j]); yield;
        } while (less(pivot, a[j]));
        do {
            i++;
            comparisons++;
            step(7, `Move i to ${i + 1}`, [i]); yield;
            step(8, `Check A[i] ≥ ${pivot}`, [i]); yield;
        } while (less(a[i], pivot));
        step(9, `Check i < j (${i + 1} < ${j + 1})`, [i,j]); yield;
        if (i < j) {
            step(10, `Exchange ${a[i]} and ${a[j]}`, [], [i,j]); yield;
            [a[i], a[j]] = [a[j], a[i]];
            swaps++;
            step(10, 'Keys exchanged', [], [i,j]); yield;
        } else {
            step(11, `Partition complete at ${j + 1}`, [j]); yield;
            return j;
        }
    }
}
function* quickSort(lo, hi) {
    if (lo >= hi) return;
    const split = yield* partition(lo, hi);
    yield* quickSort(lo, split);
    yield* quickSort(split + 1, hi);
}
function tick() {
    if (!running || paused) return;
    const result = iterator.next();
    if (result.done) {
        stop(); i = j = -1; line = 0; active = []; swapping = [];
        done = new Set(a.map((_, n) => n));
        status('100% sorting completed'); render(); return;
    }
    render();
    timer = setTimeout(tick, speed);
}
$('start').onclick = () => {
    if (running) {
        if (paused) { paused = false; $('start').textContent = 'PAUSE'; tick(); }
        else { paused = true; clearTimeout(timer); $('start').textContent = 'RESUME'; status('Paused'); }
        return;
    }
    if (a.length < 2) { status('Insert at least two keys.'); return; }
    comparisons = swaps = 0; done = new Set(); active = []; swapping = [];
    iterator = quickSort(0, a.length - 1);
    running = true; paused = false; $('start').textContent = 'PAUSE';
    tick();
};
$('insert').onclick = () => {
    if (running) return;
    const raw = $('key').value.trim();
    if (!raw) { status('Enter a key.'); return; }
    let value = raw;
    if (type !== 'string') {
        value = Number(raw);
        if (!Number.isFinite(value) || (type === 'integer' && !Number.isSafeInteger(value))) {
            status('Enter a valid ' + type + '.'); return;
        }
    }
    if (a.length >= 100) { status('Maximum 100 keys.'); return; }
    a.push(value); original = [...a]; done.clear(); active = []; swapping = [];
    i = j = -1; line = swaps = comparisons = 0;
    status('Key inserted. Press START.'); render();
};
$('reset').onclick = () => reset(false);
$('clear').onclick = () => reset(true);
document.querySelectorAll('[name=type]').forEach(el => el.onchange = () => {
    type = el.value;
    $('key').value = type === 'string' ? 'Saeed' : type === 'integer' ? '26' : '2.6';
    reset(false);
});
document.querySelectorAll('[name=speed]').forEach(el => el.onchange = () => { speed = Number(el.value); });
reset();
