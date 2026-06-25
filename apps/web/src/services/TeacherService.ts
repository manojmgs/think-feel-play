/**
 * Teacher Service — Supabase-backed
 *
 * Replaced Firestore 'students' collection with Supabase class_memberships + child_profiles.
 * Teacher reads students via class_memberships → child_profiles (RLS enforced).
 */

import { supabase } from '@/lib/supabase';
import { AnalyticsService } from './AnalyticsService';

export interface Student {
  id: string;
  name: string;
  ageGroup: string;
  assignedTeacher: string;
  progress?: {
    completedLevels: number;
    totalScore: number;
    lastActive?: string;
  };
  premiumAttempts: number;
}

export const TeacherService = {
  /** Get all child_profiles for classes owned by this teacher. */
  async getStudents(teacherProfileId: string): Promise<Student[]> {
    try {
      const { data, error } = await supabase
        .from('class_memberships')
        .select(`
          child_profile_id,
          child_profiles (
            id,
            nickname,
            age_band,
            updated_at
          ),
          classes!inner (
            teacher_profile_id
          )
        `)
        .eq('classes.teacher_profile_id', teacherProfileId)
        .eq('status', 'active');

      if (error) throw error;

      return (data ?? []).map((row: any) => ({
        id: row.child_profiles?.id ?? row.child_profile_id,
        name: row.child_profiles?.nickname ?? 'Unknown',
        ageGroup: row.child_profiles?.age_band ?? '6-7',
        assignedTeacher: teacherProfileId,
        premiumAttempts: 0,
      }));
    } catch (error) {
      console.error('[TeacherService] Error fetching students:', error);
      throw error;
    }
  },

  /** Add a child to a teacher's class — use classService.joinClass instead. */
  async addStudent(teacherId: string, name: string, ageGroup: string): Promise<string> {
    // Creating a child profile requires going through the parent flow.
    // This legacy method is a no-op that returns a placeholder ID.
    console.warn(
      '[TeacherService] addStudent is deprecated. Use classService.joinClass with a join code.',
    );
    AnalyticsService.trackEvent('STUDENT_ADDED', {
      userId: teacherId,
      details: { name, ageGroup },
    });
    return '';
  },

  /** Update a child nickname/age_band. */
  async updateStudent(studentId: string, updates: Partial<Student>): Promise<void> {
    try {
      const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (updates.name) payload.nickname = updates.name;
      if (updates.ageGroup) payload.age_band = updates.ageGroup;

      const { error } = await supabase
        .from('child_profiles')
        .update(payload)
        .eq('id', studentId);

      if (error) throw error;
    } catch (error) {
      console.error('[TeacherService] Error updating student:', error);
      throw error;
    }
  },

  /** Remove a student from a class (sets status='removed', child_profile untouched). */
  async removeStudent(teacherId: string, studentId: string, classId?: string): Promise<void> {
    try {
      let query = supabase
        .from('class_memberships')
        .update({ status: 'removed' })
        .eq('child_profile_id', studentId);

      if (classId) {
        query = query.eq('class_id', classId);
      }

      const { error } = await query;

      if (error) throw error;

      AnalyticsService.trackEvent('STUDENT_REMOVED', {
        userId: teacherId,
        details: { studentId, classId },
      });
    } catch (error) {
      console.error('[TeacherService] Error removing student:', error);
      throw error;
    }
  },
};
