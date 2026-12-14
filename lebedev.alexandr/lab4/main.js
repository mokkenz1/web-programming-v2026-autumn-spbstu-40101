import {ClothingItem} from './model.js';

const STORAGE_KEY = 'clothing-items';
const DELAY = 300;

const form = document.querySelector('[data-testid="entity-form"]');
const list = document.querySelector('[data-testid="entity-list"]');
const message = document.querySelector('.message');

let items = loadItems();

function loadItems() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  return saved.map(
    ({id, name, size, colors}) => new ClothingItem(id, name, size, colors),
  );
}

function runLater(action) {
  return new Promise((resolve) => {
    setTimeout(() => {
      action();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      render();
      resolve();
    }, DELAY);
  });
}

function createElement(tag, text = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function createButton(text, type = 'button') {
  const button = createElement('button', text);
  button.type = type;
  return button;
}

function createColorList(item) {
  const colors = createElement('ul');

  for (const color of item.colors) {
    const row = createElement('li', color);
    const button = createButton('Удалить цвет');
    button.addEventListener('click', () =>
      runLater(() => item.removeColor(color)),
    );
    row.append(button);
    colors.append(row);
  }

  return colors;
}

function createColorForm(item) {
  const colorForm = createElement('form');
  colorForm.className = 'color-form';

  const input = createElement('input');
  input.name = 'color';
  input.placeholder = 'Цвет';
  input.ariaLabel = 'Цвет';
  input.required = true;

  colorForm.append(input, createButton('Добавить цвет', 'submit'));
  colorForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const color = input.value.trim().toLowerCase();

    if (color) {
      runLater(() => item.addColor(color));
    }
  });

  return colorForm;
}

function createCard(item) {
  const card = createElement('article');
  card.className = 'card';
  card.dataset.testid = 'entity-card';

  const deleteButton = createButton('Удалить товар');
  deleteButton.dataset.testid = 'delete-entity';
  deleteButton.addEventListener('click', () =>
    runLater(() => {
      items = items.filter((other) => other !== item);
    }),
  );

  card.append(
    createElement('h2', item.name),
    createElement('p', `ID: ${item.id}`),
    createElement('p', `Размер: ${item.size}`),
    createElement('p', `Количество цветов: ${item.colorsCount}`),
    createColorList(item),
    createColorForm(item),
    deleteButton,
  );

  return card;
}

function render() {
  list.replaceChildren(...items.map(createCard));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const id = Number(data.get('id'));
  const name = data.get('name').trim();
  const size = data.get('size');

  runLater(() => {
    const isTaken = items.some((item) => item.id === id);
    message.textContent = isTaken ? `Товар с ID ${id} уже есть` : '';

    if (!isTaken) {
      items.push(new ClothingItem(id, name, size));
      form.reset();
    }
  });
});

render();
