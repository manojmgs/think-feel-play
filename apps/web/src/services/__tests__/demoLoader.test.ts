import { describe, expect, it } from 'vitest';
import {
  getDemoProfileIdentity,
  getParentDashboardDemoData,
  getTeacherDashboardDemoData,
} from '../demoLoader';

describe('demoLoader', () => {
  it('resolves the default parent and teacher demo identities', async () => {
    await expect(getDemoProfileIdentity('parent')).resolves.toEqual(expect.objectContaining({
      demoProfileId: 'parent-sarah-001',
      demoEmail: 'sarah.johnson@test.com',
    }));

    await expect(getDemoProfileIdentity('teacher')).resolves.toEqual(expect.objectContaining({
      demoProfileId: 'teacher-anderson-001',
      demoEmail: 'teacher.anderson@school.com',
    }));
  });

  it('builds parent dashboard demo data with linked children and child sessions', async () => {
    const demoData = await getParentDashboardDemoData('parent-sarah-001');

    expect(demoData.parent.name).toBe('Sarah Johnson');
    expect(demoData.children.map((child) => child.id)).toEqual([
      'kid-emma-001',
      'kid-lucas-001',
      'kid-mia-001',
    ]);
    expect(demoData.recentSessionsByChild['kid-emma-001'][0]).toEqual(expect.objectContaining({
      gameType: 'think-feel',
      score: 85,
    }));
    expect(demoData.conversationStartersByChild['kid-mia-001'][0]).toContain('Your children are making great progress');
  });

  it('builds teacher dashboard demo data with class pulse and filtered students', async () => {
    const demoData = await getTeacherDashboardDemoData('teacher-anderson-001');

    expect(demoData.profile).toEqual(expect.objectContaining({
      id: 'teacher-anderson-001',
      name: 'Ms. Anderson',
      className: 'Grade 5-B',
    }));
    expect(demoData.students.map((student) => student.id)).toEqual([
      'kid-emma-001',
      'kid-lucas-001',
      'kid-mia-001',
      'kid-noah-001',
    ]);
    expect(demoData.classPulse.avgTimeMinutes).toBeGreaterThan(0);
    expect(demoData.students[0].metrics.overallScore).toBeGreaterThan(0);
  });
});


