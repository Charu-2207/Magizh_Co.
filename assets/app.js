const celebrations = [
    {
        type: 'Wedding',
        title: 'From roka to reception',
        description: 'Mehendi, sangeet, ceremony and reception — we’ll help keep the moving parts in one plan.',
        price: 250000,
        label: 'WEDDINGS',
        image: 'wedding'
    },
    {
        type: 'Birthday',
        title: 'A birthday with your people',
        description: 'A kids’ party, a family lunch or a big evening out. We can help with the details.',
        price: 35000,
        label: 'BIRTHDAYS',
        image: 'birthday'
    },
    {
        type: 'Engagement',
        title: 'Engagements & roka',
        description: 'A family roka at home or a ring ceremony at a venue, planned to suit both families.',
        price: 75000,
        label: 'ENGAGEMENTS',
        image: 'engagement'
    },
    {
        type: 'Farewell',
        title: 'A farewell to remember',
        description: 'For school, college or work: good food, a few speeches and time with your people.',
        price: 45000,
        label: 'FAREWELLS',
        image: 'farewell'
    }
];

const celebrationGrid = document.querySelector('#celebrationGrid');
const eventSearch = document.querySelector('#eventSearch');
const eventFilters = document.querySelector('#eventFilters');
const resultsCount = document.querySelector('#resultsCount');
const emptyState = document.querySelector('#emptyState');
const plannerModalElement = document.querySelector('#plannerModal');
const plannerModal = bootstrap.Modal.getOrCreateInstance(plannerModalElement);
const plannerForm = document.querySelector('#plannerForm');
const plannerFormView = document.querySelector('#plannerFormView');
const plannerConfirmation = document.querySelector('#plannerConfirmation');
const eventTypeSelect = document.querySelector('#eventType');
const guestPhone = document.querySelector('#guestPhone');

let activeCategory = 'All';

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[character]));

const formatRupees = (amount) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
}).format(amount);

const renderCelebrations = () => {
    const searchTerm = eventSearch.value.trim().toLowerCase();
    const visibleCelebrations = celebrations.filter((item) => {
        const matchesCategory = activeCategory === 'All' || item.type === activeCategory;
        const searchableText = `${item.title} ${item.type} ${item.description}`.toLowerCase();
        return matchesCategory && searchableText.includes(searchTerm);
    });

    resultsCount.textContent = `Showing ${visibleCelebrations.length} ${visibleCelebrations.length === 1 ? 'celebration' : 'celebrations'}`;
    emptyState.classList.toggle('d-none', visibleCelebrations.length > 0);
    celebrationGrid.classList.toggle('d-none', visibleCelebrations.length === 0);

    celebrationGrid.innerHTML = visibleCelebrations.map((item) => `
        <div class="col-sm-6 col-lg-3">
            <article class="celebration-card">
                <div class="celebration-art">
                    <img class="celebration-image" src="assets/images/${escapeHTML(item.image)}.svg" alt="${escapeHTML(item.type)} celebration illustration" loading="lazy">
                    <span class="card-kicker">${escapeHTML(item.label)}</span>
                </div>
                <div class="celebration-card-body">
                    <h3>${escapeHTML(item.title)}</h3>
                    <p>${escapeHTML(item.description)}</p>
                    <div class="card-detail">
                        <span class="starting-price">${formatRupees(item.price)}<small>Planning starts at</small></span>
                        <button class="text-link" type="button" data-plan-type="${escapeHTML(item.type)}">Let’s plan <span aria-hidden="true">→</span></button>
                    </div>
                </div>
            </article>
        </div>
    `).join('');
};

const openPlanner = (type = '') => {
    plannerForm.reset();
    eventTypeSelect.value = type;
    plannerFormView.classList.remove('d-none');
    plannerConfirmation.classList.add('d-none');
    plannerModal.show();
};

eventSearch.addEventListener('input', renderCelebrations);

eventFilters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;

    activeCategory = button.dataset.category;
    eventFilters.querySelectorAll('[data-category]').forEach((filterButton) => {
        const isActive = filterButton === button;
        filterButton.classList.toggle('is-active', isActive);
        filterButton.setAttribute('aria-pressed', String(isActive));
    });
    renderCelebrations();
});

celebrationGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-plan-type]');
    if (button) openPlanner(button.dataset.planType);
});

document.querySelectorAll('[data-open-planner]').forEach((button) => {
    button.addEventListener('click', () => openPlanner());
});

guestPhone.addEventListener('input', () => {
    const digitCount = guestPhone.value.replace(/\D/g, '').length;
    guestPhone.setCustomValidity(
        digitCount >= 10 && digitCount <= 13
            ? ''
            : 'Enter a phone number with 10 to 13 digits.'
    );
});

plannerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!plannerForm.reportValidity()) return;

    const formData = new FormData(plannerForm);
    const name = String(formData.get('name')).trim();
    const eventType = String(formData.get('event_type'));
    const city = String(formData.get('city')).trim();
    const date = String(formData.get('date'));
    const dateCopy = date
        ? ` around ${new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))}`
        : '';
    const guestCount = String(formData.get('guest_count')).toLowerCase();

    document.querySelector('#confirmationHeading').textContent = `Thanks, ${name}.`;
    document.querySelector('#confirmationMessage').textContent =
        `Your ${eventType.toLowerCase()} in ${city}${dateCopy} for ${guestCount} guests — a lovely place to start.`;
    plannerFormView.classList.add('d-none');
    plannerConfirmation.classList.remove('d-none');
});

plannerModalElement.addEventListener('hidden.bs.modal', () => {
    plannerForm.reset();
    plannerFormView.classList.remove('d-none');
    plannerConfirmation.classList.add('d-none');
});

document.querySelector('#eventDate').min = new Date().toISOString().slice(0, 10);
document.querySelector('#currentYear').textContent = new Date().getFullYear();
renderCelebrations();
