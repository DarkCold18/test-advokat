lucide.createIcons();

// Мобільне меню
const mobileMenuBtn = document.getElementById('mobile-menu-button');
const mobileMenu = document.getElementById('mobile-menu');
const menuIcon = document.getElementById('menu-icon');
const mobileLinks = document.querySelectorAll('.mobile-link');

function toggleMenu() {
  mobileMenu.classList.toggle('hidden');
  const isOpen = !mobileMenu.classList.contains('hidden');
  menuIcon.setAttribute('data-lucide', isOpen ? 'x' : 'menu');
  lucide.createIcons();
}

mobileMenuBtn.addEventListener('click', toggleMenu);
mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    if (!mobileMenu.classList.contains('hidden')) toggleMenu();
  });
});

// Анімації при скролінгу
const animObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      animObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.animate-on-scroll').forEach(el => animObserver.observe(el));

// Динамічне меню
const sections = document.querySelectorAll("section[id], footer[id]");
const navLinks = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", () => {
  let current = "";
  
  sections.forEach((section) => {
    const sectionTop = section.offsetTop;
    if (window.scrollY >= sectionTop - 120) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("text-gold", "font-bold");
    link.classList.add("text-gray-400", "font-medium");
    
    if (link.getAttribute("href") === `#${current}`) {
      link.classList.remove("text-gray-400", "font-medium");
      link.classList.add("text-gold", "font-bold");
    }
  });
});

document.getElementById('year').textContent = new Date().getFullYear();

// Ініціалізація F.A.Q.
function initFaqAccordion() {
  document.querySelectorAll('.faq-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const content = btn.nextElementSibling;
      const icon = btn.querySelector('.faq-icon');
      const isOpen = content.style.maxHeight && content.style.maxHeight !== '0px';

      document.querySelectorAll('.faq-content').forEach(c => {
        c.style.maxHeight = '0px';
      });
      document.querySelectorAll('.faq-icon').forEach(i => {
        i.setAttribute('data-lucide', 'plus');
        i.classList.remove('rotate-180', 'text-gold-light');
      });

      if (!isOpen) {
        content.style.maxHeight = content.scrollHeight + 'px';
        icon.setAttribute('data-lucide', 'minus');
      }

      lucide.createIcons();
    });
  });
}

initFaqAccordion();

// Lightbox для сертифікатів (збільшення по кліку, працює і для нових фото з CMS)
const modal = document.getElementById('image-modal');
const modalImg = document.getElementById('modal-image');

function openModal(src) {
  modalImg.src = src;
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  
  setTimeout(() => {
    modal.classList.remove('opacity-0');
    modalImg.classList.remove('scale-95');
    modalImg.classList.add('scale-100');
  }, 10);
  
  lucide.createIcons();
}

function closeModal() {
  modal.classList.add('opacity-0');
  modalImg.classList.remove('scale-100');
  modalImg.classList.add('scale-95');
  document.body.style.overflow = '';
  
  setTimeout(() => {
    modal.classList.add('hidden');
    modalImg.src = '';
  }, 300);
}

document.addEventListener('click', (e) => {
  const cert = e.target.closest('.cert-zoom');
  if (cert) {
    openModal(cert.src);
  }
});

modal.addEventListener('click', (e) => {
  if (e.target === modal || e.target.closest('#close-modal')) {
    closeModal();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeModal();
  }
});

// Завантаження контенту з адмін-панелі (data/content.json)
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function withCacheBuster(url, version) {
  if (!url) return '';
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}v=${version}`;
}

async function loadSiteContent() {
  try {
    const cacheBuster = Date.now();
    const response = await fetch('data/content.json?v=' + cacheBuster);
    if (!response.ok) return;
    const data = await response.json();

    const getByPath = (obj, path) => path.split('.').reduce((acc, key) => acc?.[key], obj);

    // 1. Тексти
    document.querySelectorAll('[data-cms]').forEach(el => {
      const val = getByPath(data, el.dataset.cms);
      if (val !== undefined && val !== null) {
        el.textContent = val;
      }
    });

    // 2. Звичайні посилання
    document.querySelectorAll('[data-cms-href]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsHref);
      if (val) el.href = val;
    });

    // 3. Телефонні посилання (tel:)
    document.querySelectorAll('[data-cms-tel]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsTel);
      if (val) {
        el.href = val.startsWith('tel:') ? val : `tel:${val.replace(/\s+/g, '')}`;
      }
    });

    // 4. Email посилання (mailto:)
    document.querySelectorAll('[data-cms-email]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsEmail);
      if (val) {
        el.href = val.startsWith('mailto:') ? val : `mailto:${val.trim()}`;
      }
    });

    // 5. Фотографії (зі скиданням кешу браузера)
    document.querySelectorAll('[data-cms-src]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsSrc);
      if (val) el.src = withCacheBuster(val, cacheBuster);
    });

    // 6. Динамічний список сертифікатів
    const certsList = document.getElementById('certificates-list');
    if (certsList && Array.isArray(data.about?.certificates)) {
      certsList.innerHTML = data.about.certificates.map(cert => `
        <img src="${escapeHtml(withCacheBuster(cert.image, cacheBuster))}" alt="${escapeHtml(cert.alt || 'Сертифікат адвоката')}" class="cert-zoom w-full h-auto border border-gold/20 opacity-80 hover:opacity-100 transition-opacity cursor-pointer">
      `).join('');
    }

    // 7. Динамічний список F.A.Q.
    const faqList = document.getElementById('faq-list');
    if (faqList && Array.isArray(data.faq) && data.faq.length > 0) {
      faqList.innerHTML = data.faq.map((item, idx) => `
        <div class="faq-item border border-gold/20 bg-dark hover:border-gold/40 transition-colors animate-on-scroll fade-up is-visible" style="transition-delay: ${idx * 0.05}s;">
          <button class="faq-toggle w-full flex items-center justify-between gap-6 text-left px-6 md:px-8 py-6">
            <span class="font-serif text-base md:text-lg text-white pr-4">${escapeHtml(item.question)}</span>
            <i data-lucide="plus" class="faq-icon h-5 w-5 text-gold shrink-0 transition-transform duration-300"></i>
          </button>
          <div class="faq-content overflow-hidden max-h-0 transition-all duration-500 ease-in-out">
            <div class="px-6 md:px-8 pb-6 text-gray-400 font-light leading-relaxed text-sm border-t border-gold/10 pt-5">
              ${escapeHtml(item.answer)}
            </div>
          </div>
        </div>
      `).join('');

      initFaqAccordion();
      lucide.createIcons();
    }
  } catch (err) {
    console.warn('Завантажено стандартний контент з HTML:', err);
  }
}

document.addEventListener('DOMContentLoaded', loadSiteContent);