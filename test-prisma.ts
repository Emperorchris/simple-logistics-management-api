import 'dotenv/config';
import { PrismaClient } from './generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

async function main() {
  try {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL as string,
    });
    
    const prisma = new PrismaClient({ adapter });
    
    await prisma.$connect();
    console.log('Connected!');
    
    const user = await prisma.user.create({
      data: {
        email: 'test-direct@example.com',
        name: 'Test Direct',
        password: 'test123',
      },
    });
    
    console.log('Created user:', user);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Full error:', error);
    console.error('Error message:', (error as any).message);
    console.error('Error stack:', (error as any).stack);
  }
}

main();
