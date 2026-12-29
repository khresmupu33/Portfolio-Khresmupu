const mobileMenu = document.getElementById('mobile-menu');
const subMenu = document.getElementById('mobile-proyek-sub');
const dropIcon = () => document.getElementById('drop-icon'); // lucide mengganti elemen <i>

function toggleMenu() {
    mobileMenu.classList.toggle('hidden');
}

function toggleMobileDropdown() {
    const closed = subMenu.classList.toggle('hidden');
    dropIcon().style.transform = closed ? 'rotate(0deg)' : 'rotate(180deg)';
}

// Tutup menu HP setelah tautan diklik
document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        subMenu.classList.add('hidden');
        dropIcon().style.transform = 'rotate(0deg)';
    });
});

// Tandai menu sesuai bagian yang sedang dilihat
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 200) current = section.id;
    });
    navLinks.forEach(link => {
        link.classList.toggle('active-nav', link.getAttribute('href') === '#' + current);
    });
}, { passive: true });

// Slider proyek (berputar terus)
const slider = document.getElementById('project-slider');
const total = slider.children.length;
Array.from(slider.children).forEach(slide => slider.appendChild(slide.cloneNode(true)));
let index = 0;
let busy = false; // mencegah klik beruntun membuat slide kosong

function move(animate) {
    slider.style.transition = animate ? 'transform 0.7s ease-in-out' : 'none';
    slider.style.transform = `translateX(-${index * 100}%)`;
}

function go(step) {
    if (busy) return;
    busy = true;
    if (step < 0 && index === 0) {
        index = total;
        move(false);
        slider.offsetWidth; // paksa browser menerapkan posisi baru
    }
    index += step;
    move(true);
    setTimeout(() => {
        if (index >= total) {
            index = 0;
            move(false);
        }
        busy = false;
    }, 700);
}

document.getElementById('next-btn').addEventListener('click', () => go(1));
document.getElementById('prev-btn').addEventListener('click', () => go(-1));

lucide.createIcons();

// ===== Efek interaktif =====
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Garis progres baca
const bar = Object.assign(document.createElement('div'), { id: 'progress' });
document.body.appendChild(bar);
addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, { passive: true });

// Sorotan cahaya mengikuti kursor di kartu
document.querySelectorAll('.green-glow, #coding .grid > div').forEach(card => {
    card.classList.add('spot');
    card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - r.left}px`);
        card.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
    card.addEventListener('pointerleave', () => card.style.setProperty('--x', '-300px'));
});

if (!calm) {
    // Konten muncul halus saat digulir
    const reveal = new IntersectionObserver(entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.animate(
            [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }],
            { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)' });
        reveal.unobserve(e.target);
    }), { threshold: 0.15 });
    document.querySelectorAll('section h2, .green-glow, .skill, #coding .grid > div')
        .forEach(el => reveal.observe(el));

    // Tombol hero tertarik ke arah kursor
    document.querySelectorAll('#beranda .flex-wrap a').forEach(btn => {
        btn.addEventListener('pointermove', e => {
            const r = btn.getBoundingClientRect();
            btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.2}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
        });
        btn.addEventListener('pointerleave', () => btn.style.translate = '0 0');
    });
}

// ===== Lapisan sinematik =====
addEventListener('DOMContentLoaded', () => { // three.js (defer) sudah siap di sini
    if (calm) return;
    const hero = document.getElementById('beranda');
    const make = (tag, props) => Object.assign(document.createElement(tag), props);

    // 1. Tirai pembuka, sekali per sesi
    let seen = false;
    try { seen = sessionStorage.getItem('intro'); sessionStorage.setItem('intro', '1'); } catch (e) {}
    const rise = delay => document.querySelectorAll('#beranda h1 > *, #beranda p, #beranda .flex-wrap').forEach((el, i) =>
        el.animate([{ opacity: 0, translate: '0 60px' }, { opacity: 1, translate: '0 0' }],
            { duration: 900, delay: delay + i * 120, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' }));
    if (!seen) {
        const curtain = make('div', { id: 'curtain', textContent: 'Khresmupu' });
        document.body.appendChild(curtain);
        curtain.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
            { duration: 800, delay: 900, fill: 'forwards', easing: 'cubic-bezier(.8,0,.2,1)' })
            .onfinish = () => curtain.remove();
    }
    rise(seen ? 0 : 1300);

    // 2. Teks raksasa berjalan, makin cepat saat digulir
    const band = make('div', { id: 'marquee' });
    band.setAttribute('aria-hidden', 'true');
    const track = make('div', { textContent: 'Web Developer — Animasi 3D — Produksi Musik — '.repeat(4) });
    band.appendChild(track);
    hero.after(band);
    let x = 0, last = scrollY;
    (function run() {
        const speed = 0.6 + Math.min(Math.abs(scrollY - last) * 0.15, 12);
        last = scrollY;
        x = (x + speed) % (track.offsetWidth / 4);
        track.style.transform = `translateX(${-x}px)`;
        requestAnimationFrame(run);
    })();

    // 3. Kursor cincin (hanya untuk mouse)
    if (matchMedia('(pointer: fine)').matches) {
        const ring = make('div', { id: 'ring' });
        document.body.appendChild(ring);
        let tx = -99, ty = -99, cx = -99, cy = -99;
        addEventListener('pointermove', e => {
            tx = e.clientX; ty = e.clientY;
            ring.classList.toggle('big', !!e.target.closest('a, button'));
        });
        (function follow() {
            cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
            ring.style.transform = `translate(${cx}px, ${cy}px)`;
            requestAnimationFrame(follow);
        })();
    }

    // 4. Permukaan air 3D dari titik-titik
    if (!window.THREE) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true }); } catch (e) { return; }
    const canvas = renderer.domElement;
    canvas.id = 'flow';
    canvas.setAttribute('aria-hidden', 'true');
    hero.prepend(canvas);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.set(0, 4, 11);
    camera.lookAt(0, -1, 0);
    const geo = new THREE.PlaneGeometry(34, 18, 150, 80);
    geo.rotateX(-Math.PI / 2);
    const water = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xbbbbbb, size: 0.045, transparent: true, opacity: 0.55 }));
    water.position.y = -2;
    scene.add(water);
    const resize = () => {
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
    };
    resize();
    addEventListener('resize', resize);
    let mx = 99, mz = 99, visible = true;
    hero.addEventListener('pointermove', e => {
        mx = (e.clientX / innerWidth - 0.5) * 22;
        mz = (e.clientY / innerHeight - 0.6) * 14;
    });
    hero.addEventListener('pointerleave', () => { mx = mz = 99; });
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(hero);
    const pos = geo.attributes.position;
    (function draw(t = 0) {
        requestAnimationFrame(draw);
        if (!visible) return;
        for (let i = 0; i < pos.count; i++) {
            const px = pos.getX(i), pz = pos.getZ(i), d = Math.hypot(px - mx, pz - mz);
            pos.setY(i, Math.sin(px * 0.55 + t * 0.001) * 0.35 + Math.cos(pz * 0.8 + t * 0.0013) * 0.3
                + (d < 4 ? Math.sin(d * 4 - t * 0.008) * (1 - d / 4) * 0.7 : 0));
        }
        pos.needsUpdate = true;
        renderer.render(scene, camera);
    })();
});

// ===== Etalase proyek =====
addEventListener('DOMContentLoaded', () => {
    const make = (tag, props) => Object.assign(document.createElement(tag), props);
    const frame = slider.parentElement;

    // 1. Pratinjau situs di setiap kartu unggulan
    const watcher = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
        const old = target.querySelector('iframe');
        target.parentElement.classList.toggle('live', isIntersecting);
        if (isIntersecting && !old && target.dataset.url && innerWidth >= 768) {
            target.appendChild(make('iframe', { src: target.dataset.url, title: 'Pratinjau proyek', tabIndex: -1 }));
        } else if (!isIntersecting && old) old.remove(); // hanya slide aktif yang dimuat
    }), { threshold: 0.3 });

    Array.from(slider.children).forEach(slide => {
        const card = slide.querySelector('.fancy-card');
        const name = card.querySelector('h3').textContent.trim();
        const link = card.querySelector('a[target="_blank"]').href;
        const view = make('a', { className: 'preview', href: link, target: '_blank' });
        view.setAttribute('aria-label', 'Buka ' + name);
        view.appendChild(make('span', { textContent: name }));
        if (link.includes('netlify.app')) view.dataset.url = link;
        card.prepend(view);
        const size = () => view.style.setProperty('--s', Math.max(view.clientWidth / 1280, view.clientHeight / 900));
        new ResizeObserver(size).observe(view);
        watcher.observe(view);
    });

    // 2. Tab proyek dengan putar otomatis
    const tabs = make('div', { id: 'tabs' });
    const names = Array.from(slider.children).slice(0, total).map(s => s.querySelector('h3').textContent.trim());
    names.forEach((name, i) => {
        const b = make('button', { type: 'button', textContent: name });
        b.appendChild(make('i'));
        b.onclick = () => { if (!busy) { index = i; move(true); } };
        tabs.appendChild(b);
    });
    frame.before(tabs);
    const sync = () => [...tabs.children].forEach((b, i) => b.classList.toggle('on', i === index % total));
    const baseMove = move;
    move = animate => { baseMove(animate); sync(); };
    sync();
    // Bar pada tab aktif menjadi pengatur waktu; berhenti saat disentuh
    if (!calm) tabs.addEventListener('animationend', () => go(1));
    const box = frame.parentElement;
    box.addEventListener('pointerenter', () => box.classList.add('paused'));
    box.addEventListener('pointerleave', () => box.classList.remove('paused'));
    box.addEventListener('focusin', () => box.classList.add('paused'));
    box.addEventListener('focusout', () => box.classList.remove('paused'));

    // 3. Filter proyek lainnya
    const grid = document.querySelector('#coding .grid');
    const cards = [...grid.children];
    const groups = {
        'Semua': null,
        'Web': /Promo|AWS|Kas|Sopan/,
        'Game & 3D': /Gadfly|ULTAH/,
        'Python & lainnya': /Lapangan|Laundry|Chatbot/
    };
    const filters = make('div', { id: 'filters' });
    Object.entries(groups).forEach(([label, rule], i) => {
        const b = make('button', { type: 'button', textContent: label, className: i ? '' : 'on' });
        b.onclick = () => {
            [...filters.children].forEach(x => x.classList.toggle('on', x === b));
            cards.forEach(c => {
                c.hidden = !!rule && !rule.test(c.querySelector('h4').textContent);
                if (!c.hidden && !calm) c.animate([{ opacity: 0, scale: .92 }, { opacity: 1, scale: 1 }], 400);
            });
        };
        filters.appendChild(b);
    });
    grid.before(filters);
});
