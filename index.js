const { Op } = require('sequelize');
const {
  sequelize, User, Post, Author, Book,
  Student, Course, Order, Item,
} = require('./models');

async function getUsersWithRecentPosts() {
  return User.findAll({
    include: [{
      model: Post,
      as: 'posts',
      where: { publishedAt: { [Op.gt]: '2023-01-01' } },
      required: true,
    }],
    order: [
      ['name', 'ASC'],
      [{ model: Post, as: 'posts' }, 'publishedAt', 'DESC'],
    ],
  });
}

async function getAllAuthorsIncludingEmpty() {
  return Author.findAll({
    include: [{
      model: Book,
      as: 'books',
      required: false,
    }],
    order: [['lastName', 'ASC']],
  });
}

async function getStudentsInAdvancedCourses() {
  return Student.findAll({
    include: [{
      model: Course,
      as: 'courses',
      where: { credits: { [Op.gt]: 3 } },
      required: true,
      through: { attributes: [] },
    }],
    order: [
      ['name', 'ASC'],
      [{ model: Course, as: 'courses' }, 'title', 'ASC'],
    ],
  });
}

async function getOrdersWithBulkItems() {
  return Order.findAll({
    include: [{
      model: Item,
      as: 'items',
      where: { quantity: { [Op.gt]: 2 } },
      required: true,
    }],
    order: [
      ['createdAt', 'DESC'],
      [{ model: Item, as: 'items' }, 'price', 'DESC'],
    ],
  });
}

async function getActiveUsersWithPublishedPosts() {
  return User.findAll({
    where: { isActive: true },
    include: [{
      model: Post,
      as: 'posts',
      where: { status: 'published' },
      required: true,
    }],
    order: [
      ['name', 'ASC'],
      [{ model: Post, as: 'posts' }, 'createdAt', 'DESC'],
    ],
  });
}

const date = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const block = (header, lines) => `\n${header}\n${lines.join('\n')}`;

const lineUser = (u) =>
  block(`Пользователь: ${u.name}`,
    u.posts.map((p) => `  - ${p.title} (${date(p.publishedAt)})`));

const lineAuthor = (a) =>
  `${a.lastName} ${a.firstName}: ` +
  (a.books.map((b) => b.title).join(', ') || '— нет книг —');

const lineStudent = (s) =>
  block(`Студент: ${s.name} (${s.group})`,
    s.courses.map((c) => `  - ${c.title} (${c.credits} кр.)`));

const lineOrder = (o) =>
  block(`Заказ ${o.number} [${o.status}] от ${date(o.createdAt)}`,
    o.items.map((i) => `  - ${i.productName}: ${i.quantity} × ${i.price}`));

const lineUserShort = (u) =>
  block(`Пользователь: ${u.name}`,
    u.posts.map((p) => `  - ${p.title} [${p.status}]`));

const print = (label, rows, format) => {
  console.log(`\n${label}`);
  console.log(rows.map(format).join('\n'));
};

async function main() {
  try {
    print('Задание 1:', await getUsersWithRecentPosts(), lineUser);
    print('Задание 2:', await getAllAuthorsIncludingEmpty(), lineAuthor);
    print('Задание 3:', await getStudentsInAdvancedCourses(), lineStudent);
    print('Задание 4:', await getOrdersWithBulkItems(), lineOrder);
    print('Задание 5:', await getActiveUsersWithPublishedPosts(), lineUserShort);
  } catch (error) {
    console.error('Ошибка:', error);
  } finally {
    await sequelize.close();
  }
}

main();