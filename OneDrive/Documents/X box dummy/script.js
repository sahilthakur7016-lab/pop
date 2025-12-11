const products = [
    {
        name: 'Xbox Series X Carbon Black',
        price: '$499',
        tier: 'pro',
        specs: ['1TB NVMe SSD', 'True 4K gaming', 'Ray tracing ready'],
        image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&w=800&q=80'
    },
    {
        name: 'Xbox Series S Digital',
        price: '$299',
        tier: 'compact',
        specs: ['512GB SSD', '1440p upscaled 4K', 'All-digital'],
        image: 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?auto=format&fit=crop&w=800&q=80'
    },
    {
        name: 'Xbox Series X | Starfield Edition',
        price: '$559',
        tier: 'limited',
        specs: ['Exclusive livery', 'Dynamic theme', 'SteelSeries skin'],
        image: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80'
    },
    {
        name: 'Xbox Series S | Performance Kit',
        price: '$349',
        tier: 'compact',
        specs: ['1TB SSD upgrade', 'Velocity white', 'Elite subscription'],
        image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=800&q=80'
    },
    {
        name: 'Xbox Elite Tower Pro',
        price: '$649',
        tier: 'pro',
        specs: ['Custom cooling', '2TB SSD', 'Dolby Vision tuned'],
        image: 'https://images.unsplash.com/photo-1621259182345-202b7c99c8da?auto=format&fit=crop&w=800&q=80'
    },
    {
        name: 'Xbox Series X Aurora',
        price: '$579',
        tier: 'limited',
        specs: ['Aurora gradient shell', 'Steelbook', 'Limited to 4K units'],
        image: 'https://images.unsplash.com/photo-1526045478516-99145907023c?auto=format&fit=crop&w=800&q=80'
    }
];

const highlights = [
    {
        title: 'Velocity Green loadouts ship in 24h',
        copy: 'Custom shells + carbon fiber faceplates ready for drop-in install.',
        image: 'https://images.unsplash.com/photo-1587202372775-98973f6539a6?auto=format&fit=crop&w=900&q=80'
    },
    {
        title: 'Game Pass Ultimate + Dolby Atmos bundle',
        copy: 'Pair Atmos-ready headsets with 3 months of Game Pass for cinematic immersion.',
        image: 'https://images.unsplash.com/photo-1580128631445-4a492ccf938c?auto=format&fit=crop&w=900&q=80'
    },
    {
        title: 'Seagate expansion cards restocked',
        copy: 'Add up to 2TB of plug-and-play storage for instant library boosts.',
        image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80'
    }
];

const faqs = [
    {
        question: 'Do consoles arrive pre-installed?',
        answer: 'Yes. Opt-in during checkout and we preload your Game Pass library, system updates, and calibrate HDR profiles.'
    },
    {
        question: 'What warranty do you include?',
        answer: 'Every purchase ships with a 3-year premium warranty that covers hardware, controllers, and Seagate expansion cards.'
    },
    {
        question: 'How fast is express shipping?',
        answer: 'We partner with same-day logistics in 78 cities. Orders placed before 1 PM local time ship within 6 hours.'
    },
    {
        question: 'Can I trade in older Xbox hardware?',
        answer: 'Yes. Submit your serial number for instant valuation, ship with our prepaid kit, and receive credit in 3 business days.'
    }
];

let cartCount = 0;

const productGrid = document.getElementById('product-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const cartBadge = document.getElementById('cart-count');
const highlightImage = document.getElementById('highlight-image');
const highlightTitle = document.getElementById('highlight-title');
const highlightCopy = document.getElementById('highlight-copy');
const highlightCta = document.getElementById('highlight-cta');
const faqList = document.getElementById('faq-list');
const themeToggle = document.getElementById('theme-toggle');
const newsletterForm = document.getElementById('newsletter-form');
const newsletterFeedback = document.getElementById('newsletter-feedback');

function renderProducts(list) {
    productGrid.innerHTML = list.map(product => `
        <article class="product-card" data-tier="${product.tier}">
            <img src="${product.image}" alt="${product.name}">
            <div>
                <p class="eyebrow">${product.tier} tier</p>
                <h3>${product.name}</h3>
                <ul>${product.specs.map(spec => `<li>${spec}</li>`).join('')}</ul>
            </div>
            <div class="price-row">
                <p class="price">${product.price}</p>
                <button class="ghost-btn add-cart" data-name="${product.name}">Add to cart</button>
            </div>
        </article>
    `).join('');
}

function filterProducts(tier) {
    if (tier === 'all') {
        renderProducts(products);
        return;
    }
    renderProducts(products.filter(product => product.tier === tier));
}

function cycleHighlight(index = 0) {
    const highlight = highlights[index];
    highlightImage.src = highlight.image;
    highlightTitle.textContent = highlight.title;
    highlightCopy.textContent = highlight.copy;
    highlightCta.onclick = () => alert(`Jumping to: ${highlight.title}`);

    const nextIndex = (index + 1) % highlights.length;
    setTimeout(() => cycleHighlight(nextIndex), 6000);
}

function renderFaqs() {
    faqList.innerHTML = faqs.map((faq, idx) => `
        <article class="accordion-item ${idx === 0 ? 'open' : ''}">
            <button class="accordion-header" aria-expanded="${idx === 0}">
                ${faq.question}
                <span>${idx === 0 ? '−' : '+'}</span>
            </button>
            <div class="accordion-content">
                <p>${faq.answer}</p>
            </div>
        </article>
    `).join('');

    faqList.querySelectorAll('.accordion-header').forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const isOpen = item.classList.contains('open');
            faqList.querySelectorAll('.accordion-item').forEach(i => {
                i.classList.remove('open');
                i.querySelector('.accordion-header span').textContent = '+';
                i.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
            });
            if (!isOpen) {
                item.classList.add('open');
                header.querySelector('span').textContent = '−';
                header.setAttribute('aria-expanded', 'true');
            }
        });
    });
}

function updateCart() {
    cartCount += 1;
    cartBadge.textContent = cartCount;
}

function attachCartEvents() {
    productGrid.addEventListener('click', evt => {
        if (evt.target.closest('.add-cart')) {
            const name = evt.target.dataset.name;
            updateCart();
            evt.target.textContent = 'Added';
            setTimeout(() => evt.target.textContent = 'Add to cart', 1500);
            console.log(`Added ${name} to cart`);
        }
    });
}

function initFilters() {
    filterButtons.forEach(btn => btn.addEventListener('click', () => {
        filterButtons.forEach(button => button.classList.remove('active'));
        btn.classList.add('active');
        filterProducts(btn.dataset.filter);
    }));
}

function initThemeToggle() {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light');
        themeToggle.textContent = document.body.classList.contains('light') ? 'Dark Mode' : 'Light Mode';
    });
}

function initNewsletter() {
    newsletterForm.addEventListener('submit', evt => {
        evt.preventDefault();
        const email = newsletterForm.email.value;
        newsletterFeedback.textContent = `Locked in, ${email}! Check your inbox for early drops.`;
        newsletterForm.reset();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderProducts(products);
    initFilters();
    attachCartEvents();
    cycleHighlight();
    renderFaqs();
    initThemeToggle();
    initNewsletter();
});

