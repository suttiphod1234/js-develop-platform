import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seeding...');

    // Create demo user
    const hashedPassword = await bcrypt.hash('password123', 10);

    const user = await prisma.user.upsert({
        where: { email: 'demo@js-develop.com' },
        update: {},
        create: {
            email: 'demo@js-develop.com',
            password: hashedPassword,
            name: 'Demo User',
            emailVerified: true,
        },
    });

    console.log('✅ Created demo user:', user.email);

    // Create API key for demo user
    const apiKey = await prisma.apiKey.upsert({
        where: { key: 'jsd_demo_key_12345' },
        update: {},
        create: {
            key: 'jsd_demo_key_12345',
            name: 'Demo API Key',
            userId: user.id,
            rateLimit: 100,
        },
    });

    console.log('✅ Created demo API key:', apiKey.key);

    // Create sample conversation
    const conversation = await prisma.conversation.create({
        data: {
            title: 'Sample Conversation',
            userId: user.id,
            provider: 'openai',
            model: 'gpt-4',
            messages: {
                create: [
                    {
                        role: 'user',
                        content: 'Hello, how are you?',
                        tokens: 5,
                    },
                    {
                        role: 'assistant',
                        content: 'I am doing well, thank you! How can I help you today?',
                        tokens: 12,
                    },
                ],
            },
        },
    });

    console.log('✅ Created sample conversation:', conversation.id);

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
