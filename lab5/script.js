const countOutput = document.querySelector('#count');
let count = 0;
document.querySelector('#increment').addEventListener('click', () => {
  count += 1;
  countOutput.value = count;
});

const filter = document.querySelector('#filter');
const fruits = document.querySelectorAll('#fruit-list li');
const fruitEmpty = document.querySelector('#fruit-empty');
filter.addEventListener('input', () => {
  const query = filter.value.trim().toLowerCase();
  let matches = 0;
  fruits.forEach((fruit) => {
    fruit.hidden = !fruit.textContent.toLowerCase().includes(query);
    if (!fruit.hidden) matches += 1;
  });
  fruitEmpty.hidden = matches > 0;
});

function createProductCard(name, price, imageUrl) {
  const card = document.createElement('div');
  card.className = 'product-card';
  const image = document.createElement('img');
  image.src = imageUrl;
  image.alt = name;
  const title = document.createElement('h3');
  title.textContent = name;
  const cost = document.createElement('p');
  cost.textContent = price.toLocaleString('ru-RU') + ' ₽';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Купить';
  button.addEventListener('click', () => {
    document.querySelector('#purchase').textContent = 'Выбран товар «' + name + '».';
  });
  card.append(image, title, cost, button);
  return card;
}

const products = document.querySelector('#products');
[
  ['Клавиатура', 3290, 'images/keyboard.jpg'],
  ['Наушники', 4590, 'images/headphones.jpg'],
  ['Мышь', 2490, 'images/mouse.jpg']
].forEach(([name, price, imageUrl]) => products.append(createProductCard(name, price, imageUrl)));

const form = document.querySelector('#todo-form');
const input = document.querySelector('#task-input');
const list = document.querySelector('#todo-list');
input.addEventListener('input', () => input.setCustomValidity(''));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.setCustomValidity('Введите название задачи.');
    input.reportValidity();
    return;
  }
  const item = document.createElement('li');
  const label = document.createElement('span');
  label.textContent = text;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'delete-btn';
  button.textContent = 'Удалить';
  item.append(label, button);
  list.append(item);
  form.reset();
  input.focus();
});

// Один обработчик работает и для задач, добавленных позже.
list.addEventListener('click', (event) => {
  const button = event.target.closest('.delete-btn');
  if (!button) return;
  button.closest('li').remove();
  input.focus();
});
