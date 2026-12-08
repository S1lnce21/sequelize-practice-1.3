const {
  sequelize, User, Post, Author, Book,
  Student, Course, Enrollment, Order, Item,
} = require('./models');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Таблицы синхронизированы.');

    const user1 = await User.create({ name: 'Анна', email: 'anna@example.com', isActive: true });
    const user2 = await User.create({ name: 'Борис', email: 'boris@example.com', isActive: true });
    const user3 = await User.create({ name: 'Виктор', email: 'viktor@example.com', isActive: false }); // неактивный
    const user4 = await User.create({ name: 'Галина', email: 'galina@example.com', isActive: true }); // без постов

    await Post.bulkCreate([
      { title: 'Старый пост Анны', publishedAt: new Date('2022-06-01'), status: 'published', authorId: user1.id },
      { title: 'Свежий пост Анны', publishedAt: new Date('2023-05-10'), status: 'published', authorId: user1.id },
      { title: 'Черновик Анны', publishedAt: new Date('2023-07-01'), status: 'draft', authorId: user1.id },
      { title: 'Свежий пост Бориса', publishedAt: new Date('2023-03-15'), status: 'published', authorId: user2.id },
      { title: 'Архив Бориса', publishedAt: new Date('2023-08-20'), status: 'archived', authorId: user2.id },
      { title: 'Старый пост Виктора', publishedAt: new Date('2022-12-01'), status: 'published', authorId: user3.id },
    ]);

    const author1 = await Author.create({ firstName: 'Лев', lastName: 'Толстой', country: 'Россия' });
    const author2 = await Author.create({ firstName: 'Фёдор', lastName: 'Достоевский', country: 'Россия' });
    const author3 = await Author.create({ firstName: 'Джордж', lastName: 'Оруэлл', country: 'Великобритания' }); // без книг

    await Book.bulkCreate([
      { title: 'Война и мир', year: 1869, genre: 'Роман', authorId: author1.id },
      { title: 'Анна Каренина', year: 1877, genre: 'Роман', authorId: author1.id },
      { title: 'Преступление и наказание', year: 1866, genre: 'Роман', authorId: author2.id },
    ]);

    const student1 = await Student.create({ name: 'Дмитрий', group: 'ИС-21' });
    const student2 = await Student.create({ name: 'Елена', group: 'ИС-22' });

    const course1 = await Course.create({ title: 'Базы данных', credits: 4 });   // > 3
    const course2 = await Course.create({ title: 'Web-разработка', credits: 5 }); // > 3
    const course3 = await Course.create({ title: 'Физкультура', credits: 1 });    // <= 3

    await Enrollment.bulkCreate([
      { StudentId: student1.id, CourseId: course1.id, grade: 5 },
      { StudentId: student1.id, CourseId: course3.id, grade: 4 },
      { StudentId: student2.id, CourseId: course2.id, grade: 5 },
      { StudentId: student2.id, CourseId: course3.id, grade: 3 },
    ]);

    const order1 = await Order.create({ number: 'ORD-001', status: 'paid' });
    const order2 = await Order.create({ number: 'ORD-002', status: 'new' });

    await Item.bulkCreate([
      { productName: 'Ноутбук', quantity: 1, price: 75000.00, orderId: order1.id },
      { productName: 'Мышь', quantity: 3, price: 1500.00, orderId: order1.id },       // quantity > 2
      { productName: 'Клавиатура', quantity: 4, price: 3000.00, orderId: order1.id }, // quantity > 2
      { productName: 'Монитор', quantity: 2, price: 20000.00, orderId: order2.id },   // quantity = 2, не попадёт
      { productName: 'Кабель HDMI', quantity: 5, price: 500.00, orderId: order2.id },  // quantity > 2
    ]);

    console.log('Тестовые данные добавлены.');
  } catch (error) {
    console.error('Ошибка при заполнении:', error);
  } finally {
    await sequelize.close();
  }
}

seed();