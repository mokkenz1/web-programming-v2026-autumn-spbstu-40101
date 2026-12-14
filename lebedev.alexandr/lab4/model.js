export class ClothingItem {
  constructor(id, name, size, colors = []) {
    this.id = id;
    this.name = name;
    this.size = size;
    this.colors = [...colors];
  }

  get colorsCount() {
    return this.colors.length;
  }

  addColor(color) {
    if (!this.colors.includes(color)) {
      this.colors.push(color);
    }
  }

  removeColor(color) {
    this.colors = this.colors.filter((item) => item !== color);
  }
}

function groupBy(items, getKey) {
  return items.reduce((groups, item) => {
    const key = getKey(item);
    groups[key] ??= [];
    groups[key].push(item);
    return groups;
  }, {});
}

export function groupItemsBySize(items) {
  return groupBy(items, (item) => item.size);
}

export function getUniqueColors(items) {
  return [...new Set(items.flatMap((item) => item.colors))];
}

export function findItemsByColor(items, color) {
  return items.filter((item) => item.colors.includes(color));
}

export function groupItemsByColorCount(items) {
  return groupBy(items, (item) => item.colorsCount);
}

export function findItemsAboveColorCount(items, count) {
  return items.filter((item) => item.colorsCount > count);
}
