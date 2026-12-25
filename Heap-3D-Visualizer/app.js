
'use strict';

const $ = id => document.getElementById(id);

const initial = [
    22, 95, 75, 93, 92, 57, 74, 87, 87, 85,
    66, 36, 9, 60, 47, 54, 86, 70, 49, 80,
    79, 53, 30, 19, 1, 6, 9, 32, 26, 47,
    36, 49, 2, 50, 56, 56, 2, 41, 6, 45,
    3, 7, 87, 92, 93, 95, 96
];

let a = [...initial];
let mode = 'raw';
let sorted = 0;
let comparisons = 0;
let swaps = 0;
let selected = -1;
let marks = [];
let kind = '';
let iterator = null;
let timer = null;
let paused = false;
let busy = false;
let pending = null;
let speed = 450;
let angle = 0;
let tilt = 0;
let logs = [];
let operation = '';
let threeD = true;

const ns = 'http://www.w3.org/2000/svg';

const colors = {
    fix: '#ff2525',
    swap: '#ef36dc',
    normal: '#ffff35',
    sorted: '#39e94d',
    selected: '#70baff'
};

// -------------------------
// Color Selection
// -------------------------

function color(i) {
    if (selected === i) {
        return colors.selected;
    }

    if (marks.includes(i)) {
        return colors[kind] || colors.fix;
    }

    if (i >= a.length - sorted) {
        return colors.sorted;
    }

    return colors.normal;
}

// -------------------------
// Status and Trace
// -------------------------

function status(s) {
    $('status').textContent = s;
}

function log(s) {
    logs.push(s);

    if (logs.length > 300) {
        logs.shift();
    }
}

// -------------------------
// Performance Metrics
// -------------------------

function metrics() {
    $('type').textContent =
        mode === 'min' ? 'Min Heap' :
        mode === 'max' ? 'Max Heap' :
        mode === 'sorted' ? 'Sorted' : 'Raw array';

    $('comp').textContent = comparisons;
    $('swaps').textContent = swaps;

    $('counts').textContent =
        `Unsorted Keys: ${a.length - sorted}   Sorted Keys: ${sorted}`;

    $('caption').textContent =
        `Unsorted Subarray Heap Size: ${a.length - sorted}`;
}

function complexity(t, s) {
    $('time').textContent = t;
    $('space').textContent = s;
}

// -------------------------
// SVG Element Creation
// -------------------------

function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(ns, tag);

    for (const [k, v] of Object.entries(attrs)) {
        e.setAttribute(k, v);
    }

    parent.appendChild(e);
    return e;
}

// -------------------------
// Select and Swap Nodes
// -------------------------

function select(i) {
    if (busy) return;

    if (selected === i) {
        selected = -1;
        status('Selection cleared.');
    }

    else if (selected < 0) {
        selected = i;
        $('key').value = a[i];

        status(
            'Selected key ' + a[i] +
            '. Choose another node to swap, or enter a value and click Change Selected.'
        );
    }

    else {
        [a[selected], a[i]] = [a[i], a[selected]];

        swaps++;
        selected = -1;
        sorted = 0;
        mode = 'raw';
        marks = [];

        complexity('O(1)', 'O(1)');
        status('Values swapped. Rebuild a heap if needed.');
    }

    render();
}

// -------------------------
// Render Array and Tree
// -------------------------

function render() {
    metrics();

    const ar = $('array');
    ar.replaceChildren();

    a.forEach((v, i) => {
        const b = document.createElement('button');
        b.className = 'cell';
        b.style.background = color(i);

        const n = document.createElement('small');
        n.textContent = i;

        const val = document.createElement('b');
        val.textContent = v;

        b.append(n, val);
        b.onclick = () => select(i);

        ar.appendChild(b);
    });

    draw();

    $('log').replaceChildren(
        ...logs.map(s => {
            const li = document.createElement('li');
            li.textContent = s;
            return li;
        })
    );

    for (const id of [
        'insert', 'del', 'change',
        'min', 'max', 'sort', 'clear'
    ]) {
        $(id).disabled = busy;
    }

    $('pause').disabled = !busy || paused;
    $('start').disabled = !busy || !paused;
}

// -------------------------
// 3D Tree Visualization
// -------------------------

function draw() {
    const svg = $('tree');
    svg.replaceChildren();

    const W = 1100;
    const H = 500;

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

    if (!a.length) return;

    const depth = Math.floor(Math.log2(a.length));
    const coords = [];

    const r = angle * Math.PI / 180;
    const t = tilt * Math.PI / 180;

    for (let i = 0; i < a.length; i++) {
        const d = Math.floor(Math.log2(i + 1));
        const pos = i - (2 ** d - 1);

        let x = ((pos + 0.5) / 2 ** d - 0.5) * 1040;
        let y = 28 + d * (440 / Math.max(1, depth));
        let z = threeD ? (d % 2 ? 12 : -12) : 0;

        const xx = x * Math.cos(r) + z * Math.sin(r);
        const zz = -x * Math.sin(r) + z * Math.cos(r);

        const yy = (y - 250) * Math.cos(t) - zz * Math.sin(t);
        const zz2 = (y - 250) * Math.sin(t) + zz * Math.cos(t);

        const scale = 1400 / (1400 + zz2);

        coords.push({
            x: 550 + xx * scale,
            y: 250 + yy * scale,
            z: zz2,
            s: scale
        });
    }

    // Draw connecting edges

    for (let i = 1; i < a.length - sorted; i++) {
        const p = coords[Math.floor((i - 1) / 2)];
        const q = coords[i];

        svgEl('line', {
            x1: p.x,
            y1: p.y,
            x2: q.x,
            y2: q.y,
            stroke: '#555',
            'stroke-width': 1.7
        }, svg);
    }

    const size = depth >= 5 ? 23 :
                 depth === 4 ? 29 : 34;

    // Draw 3D nodes

    coords
        .map((p, i) => ({ ...p, i }))
        .sort((a, b) => b.z - a.z)
        .forEach(p => {
            const i = p.i;
            const c = color(i);
            const w = size * p.s;
            const h = w;

            const g = svgEl('g', {
                class: 'node',
                tabindex: '0',
                role: 'button',
                'aria-label': `Index ${i}, value ${a[i]}`
            }, svg);

            if (threeD) {
                svgEl('rect', {
                    x: p.x - w / 2 + 2,
                    y: p.y - h / 2 + 3,
                    width: w,
                    height: h,
                    fill: '#555',
                    opacity: '.5'
                }, g);
            }

            svgEl('rect', {
                x: p.x - w / 2,
                y: p.y - h / 2,
                width: w,
                height: h,
                fill: c,
                stroke: '#222',
                'stroke-width': 1.5
            }, g);

            const tx = svgEl('text', {
                x: p.x,
                y: p.y,
                'text-anchor': 'middle',
                'dominant-baseline': 'central',
                'font-family': 'Arial',
                'font-size': Math.max(9, w * 0.52),
                'font-weight': 'bold',
                fill: '#111'
            }, g);

            tx.textContent = a[i];
            g.onclick = () => select(i);

            g.onkeydown = e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    select(i);
                }
            };
        });
}

// -------------------------
// Heap Comparison
// -------------------------

function better(x, y, m) {
    return m === 'min' ? x < y : x > y;
}

function* compare(i, j, m) {
    comparisons++;
    marks = [i, j];
    kind = 'fix';

    status(`Compare ${a[i]} and ${a[j]}`);

    yield;

    return better(a[i], a[j], m);
}

// -------------------------
// Swap Function
// -------------------------

function* swap(i, j) {
    if (i === j) return;

    marks = [i, j];
    kind = 'swap';

    status(`Swapping ${a[i]} and ${a[j]}`);

    yield;

    [a[i], a[j]] = [a[j], a[i]];

    swaps++;
    log(`Swap indices ${i} and ${j}`);

    yield;
}

// -------------------------
// Heapify Down
// -------------------------

function* down(i, n, m) {
    while (2 * i + 1 < n) {
        let best = i;
        let l = 2 * i + 1;
        let r = l + 1;

        if (yield* compare(l, best, m)) {
            best = l;
        }

        if (r < n && (yield* compare(r, best, m))) {
            best = r;
        }

        if (best === i) break;

        yield* swap(i, best);
        i = best;
    }
}

// -------------------------
// Heapify Up
// -------------------------

function* up(i, m) {
    while (i > 0) {
        const p = Math.floor((i - 1) / 2);

        if (!(yield* compare(i, p, m))) {
            break;
        }

        yield* swap(i, p);
        i = p;
    }
}

// -------------------------
// Build Heap
// -------------------------

function* build(m) {
    for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) {
        yield* down(i, a.length, m);
    }
}

// -------------------------
// Main Heap Operations
// -------------------------

function* run(op, v) {

    // Min Heap and Max Heap

    if (op === 'min' || op === 'max') {
        mode = op;
        sorted = 0;

        yield* build(op);
    }

    // Heap Sort

    else if (op === 'sort') {
        mode = 'max';
        sorted = 0;

        yield* build('max');

        for (let end = a.length - 1; end > 0; end--) {
            yield* swap(0, end);

            sorted = a.length - end;
            marks = [];

            status(`Key ${a[end]} is sorted.`);

            yield;

            yield* down(0, end, 'max');
        }

        sorted = a.length;
        mode = 'sorted';
    }

    // Insert Key

    else if (op === 'insert') {
        if (mode !== 'min' && mode !== 'max') {
            mode = 'max';
            sorted = 0;

            yield* build(mode);
        }

        sorted = 0;
        a.push(v);

        marks = [a.length - 1];
        kind = 'fix';

        status('Inserted ' + v);

        yield;

        yield* up(a.length - 1, mode);
    }

    // Delete Key

    else if (op === 'del') {
        const i = a.indexOf(v);

        if (i < 0) {
            status('Key not found.');
            return;
        }

        if (mode !== 'min' && mode !== 'max') {
            mode = 'max';
            sorted = 0;

            yield* build(mode);
        }

        const j = a.indexOf(v);

        yield* swap(j, a.length - 1);

        a.pop();
        sorted = 0;

        if (j < a.length) {
            if (
                j > 0 &&
                (yield* compare(
                    j,
                    Math.floor((j - 1) / 2),
                    mode
                ))
            ) {
                yield* up(j, mode);
            }

            else {
                yield* down(j, a.length, mode);
            }
        }
    }

    // Change Key

    else if (op === 'change') {
        a[v.index] = v.value;
        mode = 'raw';
        sorted = 0;
    }
}

// -------------------------
// Animation Controller
// -------------------------

function tick() {
    if (!busy || paused) return;

    const r = iterator.next();

    render();

    if (r.done) {
        busy = false;
        iterator = null;
        marks = [];
        selected = -1;

        if (!$('status').textContent.includes('not found')) {
            status('Completed: ' + operation);
        }

        render();
        return;
    }

    timer = setTimeout(tick, speed);
}

// -------------------------
// Begin Operation
// -------------------------

function begin(op, v) {
    if (busy) return;

    selected = -1;
    marks = [];
    comparisons = 0;
    swaps = 0;
    logs = [];
    operation = op;

    const m = mode === 'min' || mode === 'max';

    if (op === 'min' || op === 'max') {
        complexity('O(n)', 'O(1)');
    }

    else if (op === 'sort') {
        complexity('O(n log n)', 'O(1)');
    }

    else if (op === 'insert' || op === 'del') {
        complexity(
            op === 'del'
                ? 'O(n) search + O(log n)' +
                  (m ? '' : ' + O(n) build')
                : (m
                    ? 'O(log n)'
                    : 'O(n) build + O(log n)'),
            'O(1)'
        );
    }

    else {
        complexity('O(1)', 'O(1)');
    }

    iterator = run(op, v);
    busy = true;
    paused = false;

    status('Starting ' + op);

    render();
    tick();
}

// -------------------------
// Validate Key Input
// -------------------------

function value() {
    const s = $('key').value.trim();
    const v = Number(s);

    if (
        s === '' ||
        !Number.isSafeInteger(v) ||
        v < -999 ||
        v > 999
    ) {
        status('Enter an integer from -999 to 999.');
        return null;
    }

    return v;
}

// -------------------------
// Min Heap Button
// -------------------------

$('min').onclick = () => {
    begin('min');
};

// -------------------------
// Max Heap Button
// -------------------------

$('max').onclick = () => {
    begin('max');
};

// -------------------------
// Heap Sort Button
// -------------------------

$('sort').onclick = () => {
    begin('sort');
};

// -------------------------
// Insert Button
// -------------------------

$('insert').onclick = () => {
    const v = value();

    if (v !== null) {
        if (a.length >= 63) {
            status('Maximum 63 keys.');
            return;
        }

        begin('insert', v);
    }
};

// -------------------------
// Delete Button
// -------------------------

$('del').onclick = () => {
    const v = value();

    if (v !== null) {
        begin('del', v);
    }
};

// -------------------------
// Change Selected Key
// -------------------------

$('change').onclick = () => {
    const v = value();

    if (v === null) return;

    if (selected < 0) {
        status('Select a tree node first.');
        return;
    }

    const i = selected;

    a[i] = v;
    selected = -1;
    mode = 'raw';
    sorted = 0;
    marks = [];
    comparisons = 0;
    swaps = 0;

    complexity('O(1)', 'O(1)');

    status(
        'Key changed. Choose Min Heap or Max Heap to restore heap order.'
    );

    render();
};

// -------------------------
// Pause Button
// -------------------------

$('pause').onclick = () => {
    if (!busy || paused) return;

    paused = true;
    clearTimeout(timer);

    status('Paused. Press Start to resume.');

    render();
};

// -------------------------
// Start and Resume Button
// -------------------------

$('start').onclick = () => {
    if (!busy || !paused) return;

    paused = false;

    status('Resuming ' + operation);

    render();
    tick();
};

// -------------------------
// Reset and Clear
// -------------------------

function reset(clear) {
    clearTimeout(timer);

    busy = false;
    paused = false;
    iterator = null;

    a = clear ? [] : [...initial];

    mode = 'raw';
    sorted = 0;
    selected = -1;
    marks = [];
    comparisons = 0;
    swaps = 0;
    logs = [];

    complexity('—', '—');

    status(
        clear
            ? 'Array cleared. Insert a key to begin.'
            : 'Reset to initial array.'
    );

    render();
}

$('reset').onclick = () => {
    reset(false);
};

$('clear').onclick = () => {
    reset(true);
};

// -------------------------
// Trace Button
// -------------------------

$('trace').onclick = () => {
    $('logpanel').hidden = !$('logpanel').hidden;
};

// -------------------------
// Animation Speed
// -------------------------

document.querySelectorAll('[name=speed]').forEach(e => {
    e.onchange = () => {
        speed = Number(e.value);
    };
});

// -------------------------
// 2D and 3D View
// -------------------------

$('flat').onclick = () => {
    threeD = !threeD;
    angle = 0;
    tilt = 0;

    draw();

    status(
        threeD
            ? '3D view enabled.'
            : '2D view enabled.'
    );
};

// -------------------------
// Reset View
// -------------------------

$('view').onclick = () => {
    angle = 0;
    tilt = 0;
    draw();
};

// -------------------------
// Rotate Left
// -------------------------

$('left').onclick = () => {
    angle -= 20;
    draw();
};

// -------------------------
// Rotate Right
// -------------------------

$('right').onclick = () => {
    angle += 20;
    draw();
};

// -------------------------
// Mouse Drag Rotation
// -------------------------

let drag = null;

$('stage').addEventListener('pointerdown', e => {
    if (e.target.closest('.node')) return;

    drag = {
        x: e.clientX,
        y: e.clientY
    };

    $('stage').setPointerCapture(e.pointerId);
});

$('stage').addEventListener('pointermove', e => {
    if (!drag) return;

    angle += (e.clientX - drag.x) * 0.35;

    tilt = Math.max(
        -35,
        Math.min(
            35,
            tilt + (e.clientY - drag.y) * 0.25
        )
    );

    drag = {
        x: e.clientX,
        y: e.clientY
    };

    draw();
});

for (const ev of ['pointerup', 'pointercancel']) {
    $('stage').addEventListener(ev, () => {
        drag = null;
    });
}

// -------------------------
// Initial Rendering
// -------------------------

render();
