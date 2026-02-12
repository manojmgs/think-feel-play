import { db } from '@/config/firebase';
import { collection, doc, addDoc, updateDoc, deleteDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore';
import { AnalyticsService } from './AnalyticsService';

export interface Student {
  id: string;
  name: string;
  ageGroup: string;
  assignedTeacher: string; // teacherId
  progress?: {
    completedLevels: number;
    totalScore: number;
    lastActive?: any;
  };
  premiumAttempts: number;
}

export const TeacherService = {
  // Get all students for a specific teacher
  async getStudents(teacherId: string): Promise<Student[]> {
    try {
      const q = query(
        collection(db, 'students'),
        where('assignedTeacher', '==', teacherId)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
    } catch (error) {
      console.error("Error fetching students:", error);
      throw error;
    }
  },

  // Add a new student
  async addStudent(teacherId: string, name: string, ageGroup: string) {
    try {
      const docRef = await addDoc(collection(db, 'students'), {
        name,
        ageGroup,
        assignedTeacher: teacherId,
        progress: {
          completedLevels: 0,
          totalScore: 0,
        },
        premiumAttempts: 0,
        createdAt: serverTimestamp(),
      });

      AnalyticsService.trackEvent('STUDENT_ADDED', {
        userId: teacherId,
        details: { studentId: docRef.id, ageGroup }
      });

      return docRef.id;
    } catch (error) {
      console.error("Error adding student:", error);
      throw error;
    }
  },

  // Update student details
  async updateStudent(studentId: string, updates: Partial<Student>) {
    try {
      const studentRef = doc(db, 'students', studentId);
      await updateDoc(studentRef, updates);
    } catch (error) {
      console.error("Error updating student:", error);
      throw error;
    }
  },

  // Remove a student
  async removeStudent(teacherId: string, studentId: string) {
    try {
      await deleteDoc(doc(db, 'students', studentId));

      AnalyticsService.trackEvent('STUDENT_REMOVED', {
        userId: teacherId,
        details: { studentId }
      });
    } catch (error) {
      console.error("Error removing student:", error);
      throw error;
    }
  }
};

