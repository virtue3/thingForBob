import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

interface CommentSeedData {
  id: string;
  author: string;
  text: string;
  date: string;
  likes: number;
  image: string;
}

interface SeedFile {
  comments: CommentSeedData[];
}

async function main() {
  console.log('Starting seed...');

  // Read the comments JSON file
  const seedFilePath = path.join(__dirname, '../seedData/comments1.json');
  const seedData: SeedFile = JSON.parse(fs.readFileSync(seedFilePath, 'utf-8'));

  // Create users for each unique author if they don't exist
  const uniqueAuthors = [...new Set(seedData.comments.map(c => c.author))];
  
  console.log(`Creating ${uniqueAuthors.length} users...`);
  for (const authorName of uniqueAuthors) {
    await prisma.user.upsert({
      where: { email: `${authorName.toLowerCase()}@example.com` },
      update: {},
      create: {
        name: authorName,
        email: `${authorName.toLowerCase()}@example.com`,
        isAdmin: false,
      },
    });
  }
  console.log('Users created/verified.');

  // Create comments
  console.log(`Creating ${seedData.comments.length} comments...`);
  for (const comment of seedData.comments) {
    await prisma.comment.create({
      data: {
        author: comment.author,
        text: comment.text,
        date: new Date(comment.date),
        likes: comment.likes,
        image: comment.image || null,
        videoId: 'default-video', // Default video ID since it's not in the JSON
      },
    });
  }
  console.log('Comments created.');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
