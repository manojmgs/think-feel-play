/**
 * Adapter: Sequelize Teacher-Student Repository
 *
 * Phase 5, Step 5.2 — Assignments bounded context helper.
 */

import type {
  ITeacherStudentRepository,
  TeacherStudentEntity,
} from '@pequemente/shared/repositories/ITeacherStudentRepository';

import TeacherStudent from '../../models/TeacherStudent';
import Profile from '../../models/Profile';

function toEntity(model: TeacherStudent): TeacherStudentEntity {
  return {
    id: model.id,
    teacherUserId: model.teacher_user_id,
    studentProfileId: model.student_profile_id,
    status: model.status,
    invitedVia: model.invited_via,
    invitationCode: model.invitation_code ?? null,
    invitedAt: model.invited_at,
    acceptedAt: model.accepted_at ?? null,
  };
}

export class SequelizeTeacherStudentRepository implements ITeacherStudentRepository {
  async findActiveStudentsByTeacher(teacherUserId: number): Promise<TeacherStudentEntity[]> {
    const list = await TeacherStudent.findAll({
      where: { teacher_user_id: teacherUserId, status: 'active' },
    });
    return list.map(toEntity);
  }

  async findActiveStudentsByTeacherAndAgeGroup(teacherUserId: number, ageGroup: string): Promise<number[]> {
    const list = await TeacherStudent.findAll({
      where: { teacher_user_id: teacherUserId, status: 'active' },
      include: [
        {
          model: Profile,
          as: 'student',
          where: { age_group: ageGroup },
          attributes: ['id'],
        },
      ],
    });
    return list.map((ts) => ts.student_profile_id);
  }
}

