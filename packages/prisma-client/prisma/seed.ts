const fs = require('fs');
const path = require('path');

// Muat .env dari apps/api (Database + Google Books API Key) sebelum PrismaClient diinisialisasi.
function loadEnv(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const line of content.split('\n')) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

loadEnv(path.resolve(__dirname, '../../../apps/api/.env'));

const { PrismaClient } = require('./generated/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Seed Categories
  const categories = [
    { name: 'Fiksi Sastra & Klasik', description: 'Novel, sastra klasik, dan karya fiksi' },
    { name: 'Filsafat & Pemikiran', description: 'Buku filsafat, pemikiran, dan humaniora' },
    { name: 'Sains & Kosmologi', description: 'Ilmu pengetahuan alam, fisika, biologi, kosmologi' },
    { name: 'Sejarah & Dokumenter', description: 'Sejarah dunia, Indonesia, dan buku dokumenter' },
    { name: 'Teknologi & AI', description: 'Komputer, pemrograman, AI, dan teknologi' },
    { name: 'Pengembangan Diri', description: 'Motivasi, produktivitas, psikologi, dan kehidupan' },
    { name: 'Bisnis & Ekonomi', description: 'Manajemen, keuangan, kewirausahaan, ekonomi' },
    { name: 'Agama & Spiritualitas', description: 'Buku keagamaan, spiritual, dan tasawuf' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
  console.log('✅ Categories seeded');

  // Seed Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@perpus.co.id' },
    update: {},
    create: {
      name: 'Admin PERPUS',
      email: 'admin@perpus.co.id',
      password: await bcrypt.hash('130207', 10),
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });
  console.log('✅ Admin user seeded:', admin.email);

  // Seed Demo Member
  const member = await prisma.user.upsert({
    where: { email: 'member@perpus.co.id' },
    update: {},
    create: {
      name: 'Demo Member',
      email: 'member@perpus.co.id',
      password: await bcrypt.hash('password123', 10),
      role: 'MEMBER',
      status: 'ACTIVE',
    },
  });
  console.log('✅ Demo member seeded:', member.email);

  // Seed Sample Books
  const fictionCat = await prisma.category.findUnique({ where: { name: 'Fiksi Sastra & Klasik' } });
  const philosophyCat = await prisma.category.findUnique({ where: { name: 'Filsafat & Pemikiran' } });
  const scienceCat = await prisma.category.findUnique({ where: { name: 'Sains & Kosmologi' } });
  const historyCat = await prisma.category.findUnique({ where: { name: 'Sejarah & Dokumenter' } });
  const techCat = await prisma.category.findUnique({ where: { name: 'Teknologi & AI' } });

  const sampleBooks = [
    {
      title: 'Bumi Manusia',
      author: 'Pramoedya Ananta Toer',
      publisher: 'Hasta Mitra',
      categoryId: fictionCat?.id,
      isbn: '9789799731236',
      year: 1980,
      description: 'Klasik sastra Indonesia yang menceritakan perjuangan Minke di masa kolonial.',
      coverImage: 'https://books.google.com/books/content?id=...&printsec=frontcover&img=1&zoom=1&source=gbs_api',
      totalStock: 5,
      availableStock: 5,
      shelfLocation: 'A-01-01',
    },
    {
      title: 'Laskar Pelangi',
      author: 'Andrea Hirata',
      publisher: 'Bentang Pustaka',
      categoryId: fictionCat?.id,
      isbn: '9789793062792',
      year: 2005,
      description: 'Kisah inspiratif anak-anak Belitung yang berjuang untuk pendidikan.',
      coverImage: 'https://books.google.com/books/content?id=...&printsec=frontcover&img=1&zoom=1&source=gbs_api',
      totalStock: 3,
      availableStock: 3,
      shelfLocation: 'A-01-02',
    },
    {
      title: 'Filosofi Teras',
      author: 'Henry Manampiring',
      publisher: 'Kompas',
      categoryId: philosophyCat?.id,
      isbn: '9786024123456',
      year: 2018,
      description: 'Panduan praktis filsafat Stoa untuk kehidupan modern.',
      coverImage: 'https://books.google.com/books/content?id=...&printsec=frontcover&img=1&zoom=1&source=gbs_api',
      totalStock: 4,
      availableStock: 4,
      shelfLocation: 'B-02-01',
    },
    {
      title: 'Sapiens: Riwayat Singkat Umat Manusia',
      author: 'Yuval Noah Harari',
      publisher: 'Kepustakaan Populer Gramedia',
      categoryId: historyCat?.id,
      isbn: '9786024246872',
      year: 2015,
      description: 'Sejarah umat manusia dari masa praaksara hingga era digital.',
      coverImage: 'https://books.google.com/books/content?id=...&printsec=frontcover&img=1&zoom=1&source=gbs_api',
      totalStock: 2,
      availableStock: 2,
      shelfLocation: 'C-03-01',
    },
    {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      publisher: 'Pearson',
      categoryId: techCat?.id,
      isbn: '9780132350884',
      year: 2008,
      description: 'Panduan menulis kode yang bersih, readable, dan maintainable.',
      coverImage: 'https://books.google.com/books/content?id=...&printsec=frontcover&img=1&zoom=1&source=gbs_api',
      totalStock: 3,
      availableStock: 3,
      shelfLocation: 'D-04-01',
    },
  ];

  for (const book of sampleBooks) {
    if (book.categoryId) {
      await prisma.book.upsert({
        where: { isbn: book.isbn },
        update: {},
        create: book,
      });
    }
  }
  console.log('✅ Sample books seeded');

  // Import Google Books (~20) untuk katalog agar tidak hanya 2 buku saja yang terindeks.
  const GOOGLE_BOOKS_QUERY = 'novel';
  const GOOGLE_BOOKS_MAX = 20;
  const googleApiKey = process.env.GOOGLE_BOOKS_API_KEY;
  if (!googleApiKey) {
    console.warn('⚠️  GOOGLE_BOOKS_API_KEY tidak tersedia, melewati impor Google Books.');
  } else {
    const googleCategory = await prisma.category.upsert({
      where: { name: 'Google Books' },
      update: {},
      create: { name: 'Google Books', description: 'Buku yang diimpor dari Google Books API.' },
    });

    const url =
      `https://www.googleapis.com/books/v1/volumes` +
      `?q=${encodeURIComponent(GOOGLE_BOOKS_QUERY)}&maxResults=${GOOGLE_BOOKS_MAX}&key=${encodeURIComponent(googleApiKey)}`;

    let res: Response;
    try {
      res = await fetch(url);
    } catch {
      throw new Error('Gagal terhubung ke Google Books API. Periksa koneksi internet.');
    }

    if (!res.ok) {
      throw new Error(`Google Books API mengembalikan error (HTTP ${res.status}).`);
    }

    const data = await res.json();
    const items: Array<{ volumeInfo?: any }> = Array.isArray(data?.items) ? data.items : [];

    let imported = 0;
    let skipped = 0;

    for (const item of items) {
      const info = item?.volumeInfo ?? {};
      const identifiers: Array<{ type: string; identifier: string }> = info.industryIdentifiers ?? [];
      const isbn =
        identifiers.find((i) => i.type === 'ISBN_13')?.identifier ??
        identifiers.find((i) => i.type === 'ISBN_10')?.identifier ??
        null;

      if (isbn) {
        const existing = await prisma.book.findUnique({ where: { isbn } });
        if (existing) {
          skipped++;
          continue;
        }
      }

      const year =
        info.publishedDate ? parseInt(String(info.publishedDate).slice(0, 4), 10) || new Date().getFullYear() : new Date().getFullYear();

      let coverImage: string | null =
        info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail ?? null;
      if (coverImage) {
        coverImage = coverImage.replace(/^http:\/\//i, 'https://');
      }

      try {
        await prisma.book.create({
          data: {
            title: info.title ?? 'Tanpa Judul',
            author: (info.authors ?? []).join(', ') || 'Tidak diketahui',
            publisher: info.publisher ?? 'Tidak diketahui',
            categoryId: googleCategory.id,
            isbn: isbn ?? undefined,
            year,
            description: info.description ?? undefined,
            coverImage: coverImage ?? undefined,
            totalStock: 5,
            availableStock: 5,
            shelfLocation: 'G-01',
          },
        });
        imported++;
      } catch {
        skipped++;
      }
    }

    console.log(`✅ Google Books imported: ${imported}, skipped: ${skipped}`);
  }

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
