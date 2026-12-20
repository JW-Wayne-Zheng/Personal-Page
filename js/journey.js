// A small walkable map of the career stops. Without JavaScript the stops stay a plain list.
const SPEED = 260;      // map units per second
const GRAVITY = 1700;
const JUMP = 460;
const START = 30;

export function initJourney(section) {
    try {
        setup(section);
    } catch (err) {
        // If the map can't be built, fall back to the plain list of stops.
        section.querySelector('.strip').hidden = true;
        section.querySelector('.journey-hint').hidden = true;
        section.querySelector('.stop-card').hidden = true;
        section.querySelector('.stops').hidden = false;
        console.error('Journey map failed', err);
    }
}

function setup(section) {
    const strip = section.querySelector('.strip');
    const svg = strip.querySelector('svg');
    const hint = section.querySelector('.journey-hint');
    const counter = hint.querySelector('.progress');
    const card = section.querySelector('.stop-card');
    const list = section.querySelector('.stops');
    const stories = [...list.children];
    const stops = [...svg.querySelectorAll('.stop')];
    const player = svg.querySelector('.player');
    const shadow = svg.querySelector('.shadow');
    const walked = svg.querySelector('#walked rect');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // The map must be on screen before its line can be measured.
    strip.hidden = false;

    // Sample the ground once so anything can stand on it.
    const ground = svg.querySelector('.terrain');
    const total = ground.getTotalLength();
    const samples = [];
    for (let d = 0; d <= total; d += 2) samples.push(ground.getPointAtLength(d));
    const groundY = (x) => {
        let i = samples.findIndex((p) => p.x >= x);
        if (i <= 0) return samples[Math.max(i, 0)].y;
        const a = samples[i - 1], b = samples[i];
        return a.y + ((x - a.x) / (b.x - a.x || 1)) * (b.y - a.y);
    };

    const xs = stops.map((g) => Number(g.dataset.x));
    stops.forEach((g, i) => g.setAttribute('transform', `translate(${xs[i]} ${groundY(xs[i])})`));

    hint.hidden = false;
    hint.querySelector('.hint-jump').hidden = reduced;
    card.hidden = false;
    list.hidden = true;

    let x = START, height = 0, vy = 0, target = null, held = 0;
    let furthest = START, current = -1, running = false, last = 0, clock = 0, touched = false;
    const visited = new Set();

    function arrive(i) {
        current = i;
        stops.forEach((g, j) => g.classList.toggle('current', j === i));
        stops[i].classList.add('visited');
        card.replaceChildren(...[...stories[i].children].map((n) => n.cloneNode(true)));
        const first = !visited.has(i);
        visited.add(i);
        if (visited.size === stops.length) {
            counter.textContent = 'Visited all 5. The next stop isn’t drawn yet.';
            if (first) jump();
        } else {
            counter.textContent = `Visited ${visited.size} of ${stops.length}`;
        }
    }

    function nextStop(dir) {
        if (dir > 0) return xs.find((s) => s > x + 3) ?? xs[xs.length - 1];
        return [...xs].reverse().find((s) => s < x - 3) ?? xs[0];
    }

    function walkTo(tx) {
        touched = true;
        if (reduced) { x = tx; target = null; render(0); return; }
        target = tx;
        start();
    }

    function jump() {
        if (reduced || height > 0) return;
        vy = JUMP;
        start();
    }

    function render(bob) {
        const gy = groundY(x);
        const lift = height + bob;
        player.setAttribute('transform', `translate(${x} ${gy - 7 - lift})`);
        const k = Math.max(0.45, 1 - height / 160);
        shadow.setAttribute('transform', `translate(${x} ${gy}) scale(${k})`);
        furthest = Math.max(furthest, x);
        walked.setAttribute('width', furthest);
        const near = xs.findIndex((s) => Math.abs(s - x) < 5);
        if (near !== -1 && near !== current) arrive(near);
        // On narrow screens the map scrolls sideways; keep the walker in view.
        if (strip.scrollWidth > strip.clientWidth && (target !== null || held)) {
            const px = (x / 1000) * svg.clientWidth;
            strip.scrollLeft = px - strip.clientWidth / 2;
        }
    }

    function step(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        clock += dt;
        let moving = false;
        if (target !== null) {
            const d = target - x;
            const move = Math.sign(d) * Math.min(Math.abs(d), SPEED * dt);
            x += move;
            moving = Math.abs(d) > 0.01;
            if (!moving) {
                x = target;
                target = held ? nextStop(held) : null;
                if (target === x) target = null;
            }
        }
        if (height > 0 || vy > 0) {
            vy -= GRAVITY * dt;
            height = Math.max(0, height + vy * dt);
            if (height === 0) vy = 0;
        }
        render(moving && height === 0 ? Math.abs(Math.sin(clock * 15)) * 2.5 : 0);
        if (target !== null || height > 0 || vy > 0) requestAnimationFrame(step);
        else running = false;
    }

    function start() {
        if (running) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(step);
    }

    // Keys work whenever the map is on screen; it doesn't need to be clicked first.
    const onScreen = () => {
        const r = strip.getBoundingClientRect();
        return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) >= r.height * 0.6;
    };

    // Someone paging down the page with Space should be able to keep going past the map.
    let paging = false;
    const stopPaging = () => { paging = false; };
    addEventListener('pointermove', stopPaging, { passive: true });
    addEventListener('wheel', stopPaging, { passive: true });

    document.addEventListener('keydown', (e) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (e.target.closest?.('input, textarea, select, button, [contenteditable]')) return;
        const visible = onScreen();
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            if (!visible) return;
            e.preventDefault();
            paging = false;
            const dir = e.key === 'ArrowRight' ? 1 : -1;
            if (held === dir && e.repeat) return;
            held = dir;
            walkTo(nextStop(dir));
        } else if (e.key === ' ') {
            if (!visible) paging = true;
            if (paging || reduced) return;
            e.preventDefault();
            jump();
        }
    });
    document.addEventListener('keyup', (e) => {
        if ((e.key === 'ArrowRight' && held === 1) || (e.key === 'ArrowLeft' && held === -1)) held = 0;
    });
    addEventListener('blur', () => { held = 0; });

    svg.addEventListener('click', (e) => {
        const stop = e.target.closest('.stop');
        if (stop) return walkTo(xs[stops.indexOf(stop)]);
        const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        let best = 0;
        xs.forEach((s, i) => { if (Math.abs(s - pt.x) < Math.abs(xs[best] - pt.x)) best = i; });
        walkTo(xs[best]);
    });

    render(0);

    // The one unprompted moment: the first time the map comes into view, walk to the first stop.
    new IntersectionObserver((entries, io) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        if (!touched) setTimeout(() => { if (!touched) walkTo(xs[0]); }, 350);
    }, { threshold: 0.6 }).observe(strip);
}
