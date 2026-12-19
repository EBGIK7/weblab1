
const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0
});

// Тема сохраняется для всех страниц сайта в пределах одного адреса.
const themeButton = document.querySelector('#theme');
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
}
let savedTheme;
try {
  savedTheme = localStorage.getItem('kontur-theme');
} catch {
  savedTheme = null;
}
setTheme(savedTheme === 'dark');
themeButton.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  setTheme(dark);
  try {
    localStorage.setItem('kontur-theme', dark ? 'dark' : 'light');
  } catch {
    // При запрете хранения тема работает в пределах открытой страницы.
  }
});

const productGrid = document.querySelector('#product-grid');
if (productGrid) loadCatalog();

async function loadCatalog() {
  const search = document.querySelector('#product-search');
  const category = document.querySelector('#category');
  const status = document.querySelector('#catalog-status');
  const dialog = document.querySelector('#product-dialog');
  const params = new URLSearchParams(location.search);
  const fromLink = params.get('category');
  if ([...category.options].some((option) => option.value === fromLink)) {
    category.value = fromLink;
  }

  let products;
  try {
    const response = await fetch('data/products.json');
    if (!response.ok) throw new Error('Ошибка загрузки');
    products = await response.json();
  } catch {
    status.textContent = 'Каталог не загрузился. Откройте сайт через локальный HTTP-сервер и обновите страницу.';
    return;
  }

  function renderProducts() {
    const query = search.value.trim().toLowerCase();
    const results = products.filter((product) => {
      const matchesQuery = (product.name + ' ' + product.description).toLowerCase().includes(query);
      return matchesQuery && (!category.value || product.category === category.value);
    });
    productGrid.replaceChildren(...results.map(createCard));
    status.textContent = results.length ? 'Найдено товаров: ' + results.length : 'Товары не найдены.';
  }

  // Карточки строятся из JSON. Подробности открываются в нативном dialog.
  function createCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';
    const image = document.createElement('img');
    image.src = 'images/' + product.image + '.jpg';
    image.alt = product.name;
    const info = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = product.name;
    const price = document.createElement('p');
    price.className = 'price';
    price.textContent = money.format(product.price);
    const button = document.createElement('button');
    button.className = 'button';
    button.type = 'button';
    button.textContent = 'Подробнее';
    button.setAttribute('aria-label', 'Подробнее: ' + product.name);
    button.addEventListener('click', () => {
      const dialogImage = dialog.querySelector('#product-image');
      dialogImage.src = image.src;
      dialogImage.alt = image.alt;
      dialog.querySelector('#product-title').textContent = product.name;
      dialog.querySelector('#product-info').textContent = product.description;
      dialog.querySelector('#product-price').textContent = money.format(product.price);
      dialog.showModal();
    });
    info.append(title, price, button);
    card.append(image, info);
    return card;
  }

  search.addEventListener('input', renderProducts);
  category.addEventListener('change', () => {
    if (category.value) params.set('category', category.value);
    else params.delete('category');
    const query = params.toString();
    history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
    renderProducts();
  });
  renderProducts();
}

const calculator = document.querySelector('#calculator');
if (calculator) {
  const BASE_KIT = 21000;
  const MEMORY_UNIT = 3200;
  const fields = calculator.elements;
  function updateTotal() {
    const memory = Number(fields.memory.value);
    const total = BASE_KIT + Number(fields.cpu.value) + Number(fields.gpu.value) + memory / 16 * MEMORY_UNIT;
    document.querySelector('#memory-value').value = memory + ' ГБ';
    document.querySelector('#total').value = money.format(total);
    document.querySelector('#case-preview').style.backgroundColor = fields.caseColor.value;
  }
  calculator.addEventListener('input', updateTotal);
  calculator.addEventListener('submit', (event) => event.preventDefault());
  updateTotal();
}

const slideImage = document.querySelector('#slide-image');
if (slideImage) {
  const slides = [
    ['desk', 'Игровой стол с фиолетовой подсветкой', 'Игровое рабочее место'],
    ['laptop', 'Ноутбук на деревянном столе', 'Рабочее место с ноутбуком'],
    ['board', 'Электронные элементы на плате', 'Комплектующие крупным планом']
  ];
  let current = 0;
  function goToSlide(offset) {
    current = (current + offset + slides.length) % slides.length;
    const [image, alt, caption] = slides[current];
    slideImage.src = 'images/' + image + '.jpg';
    slideImage.alt = alt;
    document.querySelector('#slide-caption').textContent = caption;
    document.querySelector('#slide-number').value = (current + 1) + ' / ' + slides.length;
  }
  document.querySelector('#previous').addEventListener('click', () => goToSlide(-1));
  document.querySelector('#next').addEventListener('click', () => goToSlide(1));
}

const feedback = document.querySelector('#feedback');
if (feedback) prepareFeedback();

function prepareFeedback() {
  const fields = feedback.elements;
  const status = document.querySelector('#form-status');
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  fields.date.min = today;

  const checks = {
    name: () => fields.name.value.trim().length < 2 ? 'Введите имя из двух или более символов.' : '',
    email: () => !fields.email.validity.valid ? 'Введите корректный email, например name@example.com.' : '',
    phone: () => {
      const digits = fields.phone.value.replace(/\D/g, '');
      return !fields.phone.validity.valid || digits.length < 10 || digits.length > 15
        ? 'Укажите телефон: от 10 до 15 цифр, допустимы пробелы, скобки и дефисы.' : '';
    },
    date: () => !fields.date.value || !fields.date.validity.valid ? 'Выберите сегодняшнюю или будущую дату.' : '',
    topic: () => !fields.topic.value ? 'Выберите тему обращения.' : '',
    message: () => fields.message.value.trim().length < 10 ? 'Опишите обращение хотя бы в 10 символах.' : '',
    attachment: () => {
      const file = fields.attachment.files[0];
      if (!file) return '';
      if (file.size > 5 * 1024 * 1024) return 'Размер файла должен быть не более 5 МБ.';
      return /\.(pdf|jpe?g|png|txt)$/i.test(file.name) ? '' : 'Допустимые форматы: PDF, JPG, PNG и TXT.';
    },
    channel: () => !fields.channel.value ? 'Выберите способ связи.' : '',
    consent: () => !fields.consent.checked ? 'Подтвердите согласие на локальную проверку.' : ''
  };
  let submitted = false;

  function validateField(name) {
    const message = checks[name]();
    const error = document.getElementById(name + '-error');
    error.textContent = message;
    feedback.querySelectorAll('[name="' + name + '"]').forEach((input) => {
      input.setAttribute('aria-describedby', error.id);
      input.setAttribute('aria-invalid', String(Boolean(message)));
    });
    return Boolean(message);
  }

  feedback.addEventListener('input', (event) => {
    status.textContent = '';
    const name = event.target.name;
    if (submitted && Object.hasOwn(checks, name)) validateField(name);
  });

  // Демонстрационный результат выводится локально, без сетевого запроса.
  feedback.addEventListener('submit', (event) => {
    event.preventDefault();
    submitted = true;
    const errors = Object.keys(checks).filter(validateField);
    if (errors.length) {
      status.textContent = 'Проверьте отмеченные поля: ' + errors.length + '.';
      feedback.querySelector('[name="' + errors[0] + '"]').focus();
      return;
    }
    const file = fields.attachment.files[0];
    status.textContent = 'Данные проверены в браузере. Тема: «' + fields.topic.value
      + '». Способ связи: ' + fields.channel.value + '. '
      + (file ? 'Выбран файл «' + file.name + '». ' : '')
      + 'Сетевой отправки не было.';
    status.focus();
  });
}
