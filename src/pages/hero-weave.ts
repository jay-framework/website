/**
 * Hero animation: the Jay spider weaves a small website out of silk, the page fills in,
 * then the spider stays alive — it blinks and fidgets every 3–5 seconds.
 *
 * The finished picture is server-rendered in page.jay-html (that is also what reduced-motion
 * visitors see). This module only animates it, and touches nothing outside the root element
 * it is given through the `heroWeave` ref.
 */

// Stage: viewBox 0 0 1000 900. Spider artwork (1805×1221) is drawn at scale S.
const S = 0.18;
const SPIDER_W = 1805 * S;
const HALF_W = SPIDER_W / 2;
const HOME_X = (1000 - SPIDER_W) / 2;
const MAX_X = 1000 - SPIDER_W;
const TOP_Y = 40;
const PIVOT = '902 610'; // rotation centre, artwork coordinates
const ABDOMEN_TOP = 40 * S; // where the dragline meets the spider
const SPINNERET = 890 * S; // where the silk feed leaves the spider
const WEAVE_SPEED = 2100; // silk units per second
const FILL_TIME = 1.3; // seconds for the wireframe to fill in

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
// eyelid closure for a blink that started d seconds ago: close fast, hold, open
const blinkAt = (d: number) =>
    d < 0 || d > 0.22 ? 0 : d < 0.07 ? d / 0.07 : d < 0.11 ? 1 : 1 - (d - 0.11) / 0.11;

interface Seg {
    el: SVGPathElement;
    fill: boolean;
    len: number;
    t0: number;
    dur: number;
}

interface Lid {
    el: SVGPathElement;
    cx: number;
    cy: number;
    r: number;
}

export interface HeroWeave {
    replay(): void;
}

export function startHeroWeave(root: HTMLElement): HeroWeave | undefined {
    const part = <T extends Element>(name: string) =>
        root.querySelector<T>(`[data-weave="${name}"]`);
    const spider = part<SVGGElement>('spider');
    const site = part<SVGGElement>('site');
    const drag = part<SVGLineElement>('drag');
    const feed = part<SVGLineElement>('feed');
    const tip = part<SVGCircleElement>('tip');
    const glow = part<SVGGElement>('glow');
    const lidGroup = part<SVGGElement>('lids');
    if (!spider || !site || !drag || !feed || !tip || !glow || !lidGroup) return undefined;

    // Reduced motion: keep the server-rendered finished page, no movement.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.classList.add('is-live');
        return { replay() {} };
    }

    const lids: Lid[] = Array.from(lidGroup.querySelectorAll<SVGPathElement>('path')).map((el) => ({
        el,
        cx: Number(el.dataset.cx),
        cy: Number(el.dataset.cy),
        r: Number(el.dataset.r),
    }));

    // Silk threads, in drawing order, timed by length.
    let total = 0;
    const segs: Seg[] = Array.from(site.querySelectorAll<SVGPathElement>('path')).map((el) => {
        const len = el.getTotalLength();
        const dur = Math.max(0.12, len / WEAVE_SPEED);
        const seg = { el, fill: !!el.dataset.fill, len, t0: total, dur };
        total += dur;
        return seg;
    });
    const weaveTime = total;

    // Animation state
    let t = 0;
    let last = 0;
    let sx = HOME_X;
    let visible = true;
    const idle = { next: 0, relax: 0, blinks: [] as number[], tdx: 0, tdy: 0, trot: 0, dy: 0, rot: 0 };

    function reset() {
        t = 0;
        idle.next = 0;
        idle.blinks = [];
        idle.tdx = idle.tdy = idle.trot = 0;
        for (const s of segs) {
            s.el.style.strokeDasharray = `${s.len} ${s.len + 2}`;
            s.el.style.strokeDashoffset = String(s.len);
            s.el.style.strokeOpacity = '1';
            if (s.fill) s.el.style.fillOpacity = '0';
        }
        root.classList.add('is-live');
    }

    function drawSilk(tt: number): DOMPoint | null {
        let at: DOMPoint | null = null;
        for (const s of segs) {
            const p = clamp((tt - s.t0) / s.dur);
            s.el.style.strokeDashoffset = String(s.len * (1 - p));
            if (p > 0 && p < 1) at = s.el.getPointAtLength(s.len * p);
        }
        return at;
    }

    function fillIn(p: number) {
        for (const s of segs) {
            if (s.fill) s.el.style.fillOpacity = p.toFixed(3);
            s.el.style.strokeOpacity = (1 - 0.65 * p).toFixed(3);
        }
    }

    function setLids(b: number) {
        for (const l of lids) {
            if (b <= 0.001) {
                l.el.setAttribute('d', '');
                continue;
            }
            // circular segment of the eye above the lid's edge
            const y = l.cy - l.r + 2 * l.r * b;
            const dy = clamp(y - l.cy, -l.r, l.r);
            const half = Math.sqrt(Math.max(0, l.r * l.r - dy * dy));
            const large = y > l.cy ? 1 : 0;
            l.el.setAttribute(
                'd',
                b >= 0.999
                    ? `M${l.cx - l.r} ${l.cy}a${l.r} ${l.r} 0 1 0 ${2 * l.r} 0a${l.r} ${l.r} 0 1 0 ${-2 * l.r} 0`
                    : `M${(l.cx - half).toFixed(1)} ${y.toFixed(1)}A${l.r} ${l.r} 0 ${large} 1 ${(l.cx + half).toFixed(1)} ${y.toFixed(1)}Z`,
            );
        }
    }

    function frame(now: number, dt: number) {
        t += dt;
        const weaving = t < weaveTime;
        const at = weaving ? drawSilk(t) : null;
        if (!weaving) drawSilk(weaveTime);
        const after = t - weaveTime;
        fillIn(easeOut(clamp(after / FILL_TIME)));

        // Idle life once the page is done: every 3–5 s blink (sometimes twice) and make one small move.
        if (!weaving && after > FILL_TIME) {
            if (!idle.next) idle.next = now + 0.8;
            if (now >= idle.next) {
                idle.blinks = Math.random() < 0.35 ? [now, now + 0.3] : [now];
                const r = Math.random();
                if (r < 0.4) idle.tdx = (Math.random() - 0.5) * 160; // shuffle sideways
                else if (r < 0.7) idle.tdy = 12 + Math.random() * 26; // drop a little on the thread
                idle.trot = (Math.random() - 0.5) * 16; // cock the head
                idle.relax = now + 1.3;
                idle.next = now + 3 + Math.random() * 2;
            }
            if (now > idle.relax) idle.trot = idle.tdy = 0;
        }

        // While weaving the spider follows the silk like a print head.
        const target = at ? clamp(at.x - HALF_W, 0, MAX_X) : HOME_X + idle.tdx;
        const swing = (target - sx) * 0.04;
        sx += (target - sx) * Math.min(1, dt * (at ? 5 : 2.2));
        idle.dy += (idle.tdy - idle.dy) * Math.min(1, dt * 3);
        idle.rot += (idle.trot + swing - idle.rot) * Math.min(1, dt * 4);
        const sy = TOP_Y + idle.dy + Math.sin(now * 2.2) * 5;
        spider!.setAttribute(
            'transform',
            `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${S}) rotate(${idle.rot.toFixed(2)} ${PIVOT})`,
        );

        const cx = (sx + HALF_W).toFixed(1);
        drag!.setAttribute('x1', cx);
        drag!.setAttribute('x2', cx);
        drag!.setAttribute('y2', (sy + ABDOMEN_TOP).toFixed(1));

        if (at) {
            tip!.setAttribute('cx', at.x.toFixed(1));
            tip!.setAttribute('cy', at.y.toFixed(1));
            tip!.setAttribute('opacity', (0.9 + 0.1 * Math.sin(now * 20)).toFixed(2));
            feed!.setAttribute('x1', cx);
            feed!.setAttribute('y1', (sy + SPINNERET).toFixed(1));
            feed!.setAttribute('x2', at.x.toFixed(1));
            feed!.setAttribute('y2', at.y.toFixed(1));
            feed!.style.strokeOpacity = '0.75';
        } else {
            tip!.setAttribute('opacity', '0');
            feed!.style.strokeOpacity = '0';
        }

        const lid = Math.max(0, ...idle.blinks.map((b) => blinkAt(now - b)));
        setLids(lid);
        const pulse = 0.75 + 0.25 * Math.sin(now * 2.4);
        glow!.style.opacity = ((at ? 1 : 0.7) * pulse * (1 - lid)).toFixed(2);
    }

    function loop(ts: number) {
        const now = ts / 1000;
        const dt = Math.min(0.05, now - (last || now));
        last = now;
        if (visible && !root.ownerDocument.hidden) frame(now, dt);
        requestAnimationFrame(loop);
    }

    new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
    }).observe(root);

    reset();
    requestAnimationFrame(loop);
    return { replay: reset };
}
