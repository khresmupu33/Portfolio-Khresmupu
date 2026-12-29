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
