import fetch from 'node-fetch';

const BASE = 'http://localhost:3001/api/v1';

async function createProfile(devHeaders: any, profile: any) {
  const res = await fetch(`${BASE}/profiles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...devHeaders,
    },
    body: JSON.stringify(profile),
  });
  return res.json();
}

async function main() {
  const devHeaders = {
    'X-Dev-Bypass': 'true',
    'X-Dev-UID': 'dev_user_teacher_001',
    'X-Dev-Email': 'teacher@local',
    'X-Dev-Role': 'teacher',
  };

  const teacherProfile = {
    name: 'Ms. Rivera',
    role: 'teacher',
    email: 'teacher@local',
  };

  console.log('Creating teacher profile...');
  const t = await createProfile(devHeaders, teacherProfile);
  console.log('Teacher created', t);

  // create parent with two children
  const parentHeaders = {
    'X-Dev-Bypass': 'true',
    'X-Dev-UID': 'dev_user_parent_001',
    'X-Dev-Email': 'parent@local',
    'X-Dev-Role': 'parent',
  };

  const parentProfile = {
    name: 'Mr. Singh',
    role: 'parent',
    email: 'parent@local',
  };

  console.log('Creating parent profile...');
  const p = await createProfile(parentHeaders, parentProfile);
  console.log('Parent created', p);

  // create two child profiles under parent
  const child1 = { name: 'Aarav', age: 6, parentId: p.id };
  const child2 = { name: 'Maya', age: 8, parentId: p.id };

  console.log('Creating children...');
  await fetch(`${BASE}/profiles/children`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...parentHeaders }, body: JSON.stringify(child1) });
  await fetch(`${BASE}/profiles/children`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...parentHeaders }, body: JSON.stringify(child2) });

  console.log('Seeding complete.');
}

main().catch((e) => console.error(e));
