/*
 * Sevana local demo seed. All people and organizations below are fictional.
 * SAFETY: this script only writes to a database whose name is exactly sevana_demo.
 * It never clears tables and uses stable IDs/upserts so it is safe to rerun.
 */
require('dotenv').config();
const { URL } = require('node:url');

const rawUrl = process.env.DATABASE_URL;
if (!rawUrl) throw new Error('DATABASE_URL is required. Configure a dedicated local sevana_demo database.');
let databaseName;
try { databaseName = decodeURIComponent(new URL(rawUrl).pathname.replace(/^\//, '')); }
catch { throw new Error('DATABASE_URL is invalid.'); }
if (databaseName !== 'sevana_demo') {
  throw new Error(`Refusing to seed database "${databaseName}". Demo seed is restricted to a database named exactly "sevana_demo".`);
}

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();
const ids = {
  admin: 'a1000000-0000-4000-8000-000000000001',
  donor: 'a1000000-0000-4000-8000-000000000002',
  owner1: 'a1000000-0000-4000-8000-000000000003',
  owner2: 'a1000000-0000-4000-8000-000000000004',
  ngo1: 'b1000000-0000-4000-8000-000000000001',
  ngo2: 'b1000000-0000-4000-8000-000000000002',
  category: 'c1000000-0000-4000-8000-000000000001',
  product1: 'd1000000-0000-4000-8000-000000000001',
  product2: 'd1000000-0000-4000-8000-000000000002',
  campaign1: 'e1000000-0000-4000-8000-000000000001',
  campaign2: 'e1000000-0000-4000-8000-000000000002',
  camp1: 'f1000000-0000-4000-8000-000000000001',
  camp2: 'f1000000-0000-4000-8000-000000000002',
};
const demoPassword = 'SevanaDemo@2026';

async function main() {
  const passwordHash = await bcrypt.hash(demoPassword, 12);
  const users = [
    [ids.admin, 'Sevana Demo Admin', 'admin@sevana.demo', 'ADMIN'],
    [ids.donor, 'Aarav Sharma', 'donor@sevana.demo', 'INDIVIDUAL'],
    [ids.owner1, 'Ananya Rao', 'ngo.owner@sevana.demo', 'INDIVIDUAL'],
    [ids.owner2, 'Rohan Iyer', 'school.owner@sevana.demo', 'INDIVIDUAL'],
  ];
  for (const [id, fullName, email, platformRole] of users) {
    await prisma.user.upsert({ where: { email }, update: { fullName, passwordHash, platformRole, isActive: true }, create: { id, fullName, email, passwordHash, platformRole, phone: '+91-90000-00000' } });
  }

  const orgs = [
    { id: ids.ngo1, name: 'Udaan Seva Foundation (Demo)', type: 'NGO', description: 'Fictional demo NGO supporting education and community health.', email: 'hello@udaanseva.demo', phone: '+91-90000-10001', address: 'Demo Community Centre, Andheri East', city: 'Mumbai', state: 'Maharashtra', verificationStatus: 'VERIFIED', verifiedAt: new Date(), legalOrganizationName: 'Udaan Seva Foundation Demo', legalForm: 'Trust', registrationReference: 'DEMO-NGO-001', authorizedContactName: 'Ananya Rao', authorizedContactEmail: 'ngo.owner@sevana.demo', authorizedContactPhone: '+91-90000-00000', areasOfWork: ['EDUCATION', 'HEALTH'], operatingLocations: ['Mumbai', 'Thane'], onboardingStatus: 'APPROVED' },
    { id: ids.ngo2, name: 'Nayi Disha Learning Collective (Demo)', type: 'COMMUNITY_GROUP', description: 'Fictional demo community organization for digital literacy.', email: 'team@nayidisha.demo', phone: '+91-90000-10002', address: 'Learning Hub, Indiranagar', city: 'Bengaluru', state: 'Karnataka', verificationStatus: 'PENDING', areasOfWork: ['EDUCATION'], operatingLocations: ['Bengaluru'], onboardingStatus: 'SUBMITTED' },
  ];
  for (const org of orgs) await prisma.organization.upsert({ where: { id: org.id }, update: org, create: org });

  for (const [organizationId, userId, role] of [[ids.ngo1, ids.owner1, 'OWNER'], [ids.ngo2, ids.owner2, 'OWNER']]) {
    await prisma.organizationMember.upsert({ where: { organizationId_userId: { organizationId, userId } }, update: { role }, create: { organizationId, userId, role } });
  }

  const category = await prisma.productCategory.upsert({ where: { slug: 'demo-handmade' }, update: { name: 'Demo Handmade & Social Enterprise' }, create: { id: ids.category, slug: 'demo-handmade', name: 'Demo Handmade & Social Enterprise' } });
  const products = [
    { id: ids.product1, organizationId: ids.ngo1, categoryId: category.id, name: 'Handwoven Cotton Tote (Demo)', description: 'Fictional sample listing made by a women-led social enterprise.', price: '349.00', inventory: 25, imagePath: null },
    { id: ids.product2, organizationId: ids.ngo1, categoryId: category.id, name: 'Recycled Paper Journal (Demo)', description: 'Fictional sample listing; proceeds would support learning programmes.', price: '199.00', inventory: 40, imagePath: null },
  ];
  for (const product of products) await prisma.product.upsert({ where: { id: product.id }, update: product, create: product });

  const campaigns = [
    { id: ids.campaign1, organizationId: ids.ngo1, createdById: ids.owner1, title: 'Digital Learning Kits for Every Child (Demo)', description: 'Synthetic campaign data for previewing the donation experience. No real funds are collected.', category: 'EDUCATION', beneficiaryGroup: 'CHILDREN', goalAmount: '150000.00', currency: 'INR', status: 'ACTIVE', location: 'Mumbai, Maharashtra' },
    { id: ids.campaign2, organizationId: ids.ngo2, createdById: ids.owner2, title: 'Community Health Awareness (Demo)', description: 'Synthetic campaign data for previewing organization workflows.', category: 'HEALTH', beneficiaryGroup: 'GENERAL', goalAmount: '75000.00', currency: 'INR', status: 'ACTIVE', location: 'Bengaluru, Karnataka' },
  ];
  for (const campaign of campaigns) await prisma.campaign.upsert({ where: { id: campaign.id }, update: campaign, create: campaign });

  const now = new Date();
  const camps = [
    { id: ids.camp1, organizationId: ids.ngo1, createdById: ids.owner1, title: 'Community Health & Wellness Camp (Demo)', description: 'Fictional event for testing camp discovery and registrations.', type: 'MEDICAL', status: 'PUBLISHED', serviceDetails: 'General health awareness and basic screening information.', targetAudience: 'Local families', venue: 'Community Hall, Andheri East', address: 'Andheri East, Mumbai, Maharashtra', city: 'Mumbai', state: 'Maharashtra', startsAt: new Date(now.getTime() + 14 * 86400000), endsAt: new Date(now.getTime() + 14 * 86400000 + 4 * 3600000), capacity: 80 },
    { id: ids.camp2, organizationId: ids.ngo2, createdById: ids.owner2, title: 'Digital Literacy Volunteer Day (Demo)', description: 'Fictional event for testing volunteer registration.', type: 'EDUCATIONAL', status: 'PUBLISHED', serviceDetails: 'Introductory digital skills workshop.', targetAudience: 'Students and senior citizens', venue: 'Indiranagar Learning Hub', address: 'Indiranagar, Bengaluru, Karnataka', city: 'Bengaluru', state: 'Karnataka', startsAt: new Date(now.getTime() + 21 * 86400000), endsAt: new Date(now.getTime() + 21 * 86400000 + 3 * 3600000), capacity: 50 },
  ];
  for (const camp of camps) await prisma.camp.upsert({ where: { id: camp.id }, update: camp, create: camp });
  await prisma.campRegistration.upsert({ where: { campId_userId: { campId: ids.camp1, userId: ids.donor } }, update: { fullName: 'Aarav Sharma', email: 'donor@sevana.demo', role: 'VOLUNTEER', status: 'REGISTERED' }, create: { campId: ids.camp1, userId: ids.donor, fullName: 'Aarav Sharma', email: 'donor@sevana.demo', phone: '+91-90000-00000', role: 'VOLUNTEER', status: 'REGISTERED' } });

  await prisma.contactMessage.upsert({ where: { id: 'a2000000-0000-4000-8000-000000000001' }, update: { status: 'NEW' }, create: { id: 'a2000000-0000-4000-8000-000000000001', name: 'Demo Visitor', email: 'visitor@sevana.demo', subject: 'Demo contact request', message: 'This is synthetic sample content for the admin contact inbox.' } });

  console.log('Demo data seeded into the dedicated sevana_demo database.');
  console.log('Demo accounts (local use only):');
  console.log('  admin@sevana.demo');
  console.log('  ngo.owner@sevana.demo');
  console.log('  school.owner@sevana.demo');
  console.log('  donor@sevana.demo');
  console.log(`  Password for all accounts: ${demoPassword}`);
  console.log('These are fictional accounts. Do not deploy or reuse these credentials in production.');
}

main().catch((error) => { console.error('Demo seed failed:', error.message); process.exitCode = 1; }).finally(async () => prisma.$disconnect());
