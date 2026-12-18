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

// Lightbox для сертифікатів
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

// Утиліти рендерингу
function escapeHtml(str) {
  return String(str ?? '')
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

function isEmpty(val) {
  return val === undefined || val === null || String(val).trim() === '';
}

let customSuccessMessage = "Дякую! Ваше повідомлення успішно надіслано. Я зв'яжуся з вами найближчим часом.";

// Завантаження контенту з адмін-панелі (data/content.json)
async function loadSiteContent() {
  try {
    const cacheBuster = Date.now();
    const response = await fetch('data/content.json?v=' + cacheBuster);
    if (!response.ok) return;
    const data = await response.json();

    const getByPath = (obj, path) => path.split('.').reduce((acc, key) => acc?.[key], obj);

    if (!isEmpty(data.cta?.successText)) {
      customSuccessMessage = data.cta.successText;
    }

    // 1. Тексти
    document.querySelectorAll('[data-cms]').forEach(el => {
      const val = getByPath(data, el.dataset.cms);
      if (isEmpty(val)) {
        el.classList.add('hidden');
      } else {
        el.classList.remove('hidden');
        el.textContent = val;
      }
    });

    // 2. Підказки у полях форми (placeholders)
    document.querySelectorAll('[data-cms-placeholder]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsPlaceholder);
      if (!isEmpty(val)) {
        el.placeholder = val;
      }
    });

    // 3. Звичайні посилання
    document.querySelectorAll('[data-cms-href]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsHref);
      if (isEmpty(val)) {
        el.classList.add('hidden');
      } else {
        el.classList.remove('hidden');
        el.href = val;
      }
    });

    // 4. Телефонні посилання (tel:)
    document.querySelectorAll('[data-cms-tel]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsTel);
      if (isEmpty(val)) {
        el.classList.add('hidden');
      } else {
        el.classList.remove('hidden');
        el.href = val.startsWith('tel:') ? val : `tel:${val.replace(/\s+/g, '')}`;
      }
    });

    // 5. Email посилання (mailto:)
    document.querySelectorAll('[data-cms-email]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsEmail);
      if (isEmpty(val)) {
        el.closest('.contact-row')?.classList.add('hidden');
      } else {
        el.closest('.contact-row')?.classList.remove('hidden');
        el.href = val.startsWith('mailto:') ? val : `mailto:${val.trim()}`;
      }
    });

    // 6. Фотографії
    document.querySelectorAll('[data-cms-src]').forEach(el => {
      const val = getByPath(data, el.dataset.cmsSrc);
      if (isEmpty(val)) {
        el.classList.add('hidden');
      } else {
        el.classList.remove('hidden');
        el.src = withCacheBuster(val, cacheBuster);
      }
    });

    // 7. Переваги
    const advSection = document.getElementById('services');
    const advList = document.getElementById('advantages-list');
    if (advList && Array.isArray(data.advantages)) {
      const validAdv = data.advantages.filter(a => !isEmpty(a?.title) || !isEmpty(a?.text));
      if (validAdv.length === 0) {
        advSection?.classList.add('hidden');
      } else {
        advSection?.classList.remove('hidden');
        if (validAdv.length === 1) {
          advList.className = 'grid grid-cols-1 max-w-xl mx-auto gap-12 text-center';
        } else if (validAdv.length === 2) {
          advList.className = 'grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-16';
        } else {
          advList.className = 'grid grid-cols-1 md:grid-cols-3 gap-16';
        }

        advList.innerHTML = validAdv.map((adv, idx) => `
          <div class="space-y-4 animate-on-scroll fade-up is-visible" style="transition-delay: ${idx * 0.1}s;">
            ${!isEmpty(adv.badge) ? `<span class="text-[9px] uppercase tracking-widest text-gold font-bold block">${escapeHtml(adv.badge)}</span>` : ''}
            ${!isEmpty(adv.title) ? `<h3 class="font-serif text-2xl italic text-white">${escapeHtml(adv.title)}</h3>` : ''}
            ${!isEmpty(adv.text) ? `<p class="text-sm text-gray-400 leading-relaxed">${escapeHtml(adv.text)}</p>` : ''}
          </div>
        `).join('');
      }
    }

    // 8. Юридичні послуги
    const practiceSection = document.getElementById('practice');
    const servicesList = document.getElementById('services-list');
    if (servicesList && Array.isArray(data.services)) {
      const validServices = data.services.filter(s => {
        const items = Array.isArray(s?.items) ? s.items.filter(i => !isEmpty(typeof i === 'string' ? i : i?.item)) : [];
        return !isEmpty(s?.title) || !isEmpty(s?.desc) || items.length > 0;
      });

      if (validServices.length === 0) {
        practiceSection?.classList.add('hidden');
      } else {
        practiceSection?.classList.remove('hidden');
        const count = validServices.length;
        let cardWidthClass = '';

        if (count === 1) {
          servicesList.className = 'grid grid-cols-1 max-w-2xl mx-auto gap-y-16';
        } else if (count === 3) {
          servicesList.className = 'grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-16';
        } else if (count % 2 === 0) {
          servicesList.className = 'grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-20';
        } else {
          servicesList.className = 'flex flex-wrap justify-center gap-x-16 gap-y-20';
          cardWidthClass = 'w-full lg:w-[calc(50%-2rem)]';
        }

        servicesList.innerHTML = validServices.map((srv, idx) => {
          const rawItems = Array.isArray(srv.items) ? srv.items : [];
          const validItems = rawItems
            .map(i => (typeof i === 'string' ? i : i?.item))
            .filter(text => !isEmpty(text));
          const iconName = !isEmpty(srv.icon) ? srv.icon : 'scale';

          return `
            <div class="${cardWidthClass} space-y-6 animate-on-scroll fade-up is-visible group" style="transition-delay: ${idx * 0.1}s;">
              <div class="flex items-center gap-6 mb-2">
                <i data-lucide="${escapeHtml(iconName)}" class="h-10 w-10 text-gold shrink-0" stroke-width="1"></i>
                ${!isEmpty(srv.title) ? `<h3 class="font-serif text-2xl text-white group-hover:text-gold transition-colors leading-tight">${escapeHtml(srv.title)}</h3>` : ''}
              </div>
              <div class="w-full h-px bg-gold/20"></div>
              ${!isEmpty(srv.desc) ? `<p class="text-sm font-light text-gray-400 leading-relaxed">${escapeHtml(srv.desc)}</p>` : ''}
              ${validItems.length > 0 ? `
                <ul class="text-sm text-gray-400 space-y-2">
                  ${validItems.map(itemText => `<li><span class="text-gold mr-2">✔</span> ${escapeHtml(itemText)}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          `;
        }).join('');
      }
    }

    // 9. Сертифікати
    const certsList = document.getElementById('certificates-list');
    if (certsList && Array.isArray(data.about?.certificates)) {
      const validCerts = data.about.certificates.filter(c => !isEmpty(c?.image));
      if (validCerts.length === 0) {
        certsList.classList.add('hidden');
      } else {
        certsList.classList.remove('hidden');
        certsList.className = validCerts.length === 1
          ? 'mt-8 grid grid-cols-1 max-w-[240px] mx-auto'
          : 'mt-8 grid grid-cols-2 gap-4 max-w-md mx-auto';

        certsList.innerHTML = validCerts.map(cert => `
          <img src="${escapeHtml(withCacheBuster(cert.image, cacheBuster))}" alt="${escapeHtml(cert.alt || 'Сертифікат адвоката')}" class="cert-zoom w-full h-auto border border-gold/20 opacity-80 hover:opacity-100 transition-opacity cursor-pointer">
        `).join('');
      }
    }

    // 10. F.A.Q.
    const faqSection = document.getElementById('faq');
    const faqList = document.getElementById('faq-list');
    if (faqList && Array.isArray(data.faq)) {
      const validFaq = data.faq.filter(item => !isEmpty(item?.question) && !isEmpty(item?.answer));
      if (validFaq.length === 0) {
        faqSection?.classList.add('hidden');
      } else {
        faqSection?.classList.remove('hidden');
        faqList.innerHTML = validFaq.map((item, idx) => `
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
      }
    }

    lucide.createIcons();
  } catch (err) {
    console.warn('Завантажено стандартний контент з HTML:', err);
  }
}

document.addEventListener('DOMContentLoaded', loadSiteContent);

// ============================================================
// ВІДПРАВКА ФОРМИ ЧЕРЕЗ NETLIFY FUNCTION (NODEMAILER)
// ============================================================
const consultationForm = document.getElementById('consultation-form');
const submitBtn = document.getElementById('submit-btn');
const submitBtnText = document.getElementById('submit-btn-text');
const formStatus = document.getElementById('form-status');

function showFormStatus(message, isSuccess) {
  formStatus.textContent = message;
  formStatus.classList.remove(
    'hidden',
    'border-gold/50',
    'text-gold',
    'bg-gold/10',
    'border-red-500/50',
    'text-red-400',
    'bg-red-500/10'
  );

  if (isSuccess) {
    formStatus.classList.add('border-gold/50', 'text-gold', 'bg-gold/10');
  } else {
    formStatus.classList.add('border-red-500/50', 'text-red-400', 'bg-red-500/10');
  }
}

if (consultationForm) {
  consultationForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(consultationForm);
    const payload = {
      user_name: formData.get('user_name'),
      user_phone: formData.get('user_phone'),
      message: formData.get('message'),
      honeypot: formData.get('honeypot')
    };

    const originalText = submitBtnText.textContent;
    submitBtn.disabled = true;
    submitBtnText.textContent = 'Відправка...';
    formStatus.classList.add('hidden');

    try {
      const response = await fetch('/.netlify/functions/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Помилка відправки');
      }

      consultationForm.reset();
      showFormStatus(customSuccessMessage, true);
    } catch (error) {
      console.error('Помилка форми:', error);
      showFormStatus('Не вдалося надіслати повідомлення. Будь ласка, спробуйте ще раз або напишіть на пошту.', false);
    } finally {
      submitBtn.disabled = false;
      submitBtnText.textContent = originalText;
    }
  });
}
