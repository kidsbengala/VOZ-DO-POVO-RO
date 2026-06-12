import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: 'Buraco na Via', slug: 'buraco-na-via', icon: '🕳️', color: '#ef4444' },
    { name: 'Iluminação Pública', slug: 'iluminacao-publica', icon: '💡', color: '#f59e0b' },
    { name: 'Esgoto a Céu Aberto', slug: 'esgoto-ceu-aberto', icon: '🚰', color: '#8b5cf6' },
    { name: 'Queimada Urbana', slug: 'queimada-urbana', icon: '🔥', color: '#dc2626' },
    { name: 'Terreno Abandonado', slug: 'terreno-abandonado', icon: '🌿', color: '#16a34a' },
    { name: 'Lixo Acumulado', slug: 'lixo-acumulado', icon: '🗑️', color: '#065f46' },
    { name: 'Falta de Água', slug: 'falta-de-agua', icon: '💧', color: '#0ea5e9' },
    { name: 'Problemas de Trânsito', slug: 'problemas-de-transito', icon: '🚦', color: '#f97316' },
    { name: 'Segurança Pública', slug: 'seguranca-publica', icon: '🚔', color: '#1d4ed8' },
    { name: 'Outros', slug: 'outros', icon: '📋', color: '#6b7280' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  const adminPassword = await bcrypt.hash('Admin@123456', 12);
  await prisma.user.upsert({
    where: { email: 'admin@vozdopovo.ro.gov.br' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@vozdopovo.ro.gov.br',
      password: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  console.log('Seed completed!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
