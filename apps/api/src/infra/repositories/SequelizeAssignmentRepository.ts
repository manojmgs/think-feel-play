/**
 * Adapter: Sequelize Assignment Repository
 *
 * Phase 5, Step 5.2 — Assignments bounded context.
 */

import type {
  IAssignmentRepository,
  AssignmentEntity,
  AssignmentWithSubmissions,
  CreateAssignmentDTO,
  UpdateAssignmentDTO,
} from '@pequemente/shared/repositories/IAssignmentRepository';

import Assignment from '../../models/Assignment';
import AssignmentSubmission from '../../models/AssignmentSubmission';
import Profile from '../../models/Profile';

function toEntity(model: Assignment): AssignmentEntity {
  return {
    id: model.id,
    teacherUserId: model.teacher_user_id,
    title: model.title,
    description: model.description ?? null,
    targetType: model.target_type,
    targetProfiles: model.target_profiles ?? null,
    targetAgeGroup: model.target_age_group ?? null,
    gameType: model.game_type,
    difficulty: model.difficulty,
    questionIds: model.question_ids ?? null,
    minQuestions: model.min_questions,
    assignedAt: model.assigned_at,
    dueDate: model.due_date ?? null,
    status: model.status,
  };
}

export class SequelizeAssignmentRepository implements IAssignmentRepository {
  async findById(id: number): Promise<AssignmentEntity | null> {
    const a = await Assignment.findByPk(id);
    return a ? toEntity(a) : null;
  }

  async findByTeacher(teacherUserId: number): Promise<AssignmentEntity[]> {
    const list = await Assignment.findAll({
      where: { teacher_user_id: teacherUserId },
      order: [['assigned_at', 'DESC']],
    });
    return list.map(toEntity);
  }

  async findByTeacherWithSubmissions(teacherUserId: number): Promise<AssignmentWithSubmissions[]> {
    const list = await Assignment.findAll({
      where: { teacher_user_id: teacherUserId },
      order: [['assigned_at', 'DESC']],
      include: [
        {
          model: AssignmentSubmission,
          as: 'submissions',
          include: [{ model: Profile, as: 'profile', attributes: ['id', 'name', 'avatar'] }],
        },
      ],
    });

    return list.map((a) => {
      const subs = (a.get('submissions') as AssignmentSubmission[] | undefined) ?? [];
      return {
        ...toEntity(a),
        submissions: subs.map((s) => {
          const profile = s.get('profile') as Profile | undefined;
          return {
            id: s.id,
            profileId: s.profile_id,
            profileName: profile?.name ?? '',
            profileAvatar: profile?.avatar ?? null,
            status: s.status,
            score: s.score ?? 0,
            submittedAt: s.submitted_at ?? null,
          };
        }),
      };
    });
  }

  async create(data: CreateAssignmentDTO): Promise<AssignmentEntity> {
    const a = await Assignment.create({
      teacher_user_id: data.teacherUserId,
      title: data.title,
      description: data.description,
      target_type: data.targetType ?? 'profile',
      target_profiles: data.targetProfiles,
      target_age_group: data.targetAgeGroup,
      game_type: data.gameType,
      difficulty: data.difficulty,
      question_ids: data.questionIds,
      min_questions: data.minQuestions ?? 5,
      due_date: data.dueDate,
    });
    return toEntity(a);
  }

  async update(id: number, data: UpdateAssignmentDTO): Promise<AssignmentEntity> {
    const a = await Assignment.findByPk(id);
    if (!a) throw new Error(`Assignment ${id} not found`);

    if (data.title !== undefined) a.title = data.title;
    if (data.description !== undefined) a.description = data.description;
    if (data.dueDate !== undefined) a.due_date = data.dueDate;
    if (data.status !== undefined) a.status = data.status;

    await a.save();
    return toEntity(a);
  }
}

