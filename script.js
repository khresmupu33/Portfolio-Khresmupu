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
    // Aliran air di bagian depan, bereaksi terhadap kursor
    const hero = document.getElementById('beranda');
    const canvas = Object.assign(document.createElement('canvas'), { id: 'flow' });
    canvas.setAttribute('aria-hidden', 'true');
    hero.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let w, h, visible = true, mx = -999, my = -999;
    const resize = () => {
        w = canvas.width = canvas.clientWidth;
        h = canvas.height = canvas.clientHeight;
    };
    resize();
    addEventListener('resize', resize);
    hero.addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mx = my = -999; });
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(hero);

    (function draw(t) {
        requestAnimationFrame(draw);
        if (!visible) return;
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < 22; i++) {
            ctx.beginPath();
            for (let x = 0; x <= w + 12; x += 12) {
                const base = h * 0.12 + i * h * 0.04;
                const wave = Math.sin(x * 0.006 + t * 0.0007 + i * 0.35) * 30
                           + Math.sin(x * 0.013 - t * 0.0004 + i) * 12;
                const d = Math.hypot(x - mx, base - my);
                const push = Math.max(0, 1 - d / 180) * (base < my ? -40 : 40);
                ctx.lineTo(x, base + wave + push);
            }
            ctx.strokeStyle = `rgba(200,200,200,${0.04 + (i % 5) * 0.025})`;
            ctx.stroke();
        }
    })(0);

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
