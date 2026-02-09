/**
 * FTUE Routes - First-Time User Experience Completion
 *
 * Single Point of Truth for FTUE completion.
 * Handles atomic creation of:
 * 1. Parent user record in MariaDB
 * 2. First child profile (optional)
 * 3. Firebase user document sync
 *
 * All in a single transaction to ensure consistency.
 */

import { Router, Request, Response } from 'express';
import { User, Profile } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { UserService } from '../services/UserService';
import { sequelize } from '../config/database';
import { firebaseAdmin } from '../config/firebase-admin';

const router = Router();

/**
 * Helper: Get age group from age
 */
function getAgeGroup(age: number): '3-5' | '5-7' | '8-10' | '11-13' | '14-17' {
  if (age <= 5) return '3-5';
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

interface FTUECompletionRequest {
  role: 'parent' | 'teacher' | 'kid';
  parentEmail?: string;
  parentName: string;
  teacherEmail?: string;
  childProfile?: {
    name: string;
    avatar: string;
    age: number;
    language?: string;
  };
  language?: string;
  consentSettings?: Record<string, unknown>;
  parentSettings?: {
    screenTimeLimit?: number;
    ageAppropriateOnly?: boolean;
    allowCompetitive?: boolean;
    allowSocial?: boolean;
  };
}

/**
 * POST /api/v1/ftue/complete - Complete FTUE in single atomic transaction
 *
 * This is the ONLY endpoint that should create users + profiles during FTUE.
 * Ensures single point of truth and prevents duplicate creation.
 */
router.post('/complete', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized('Firebase authentication required');
  }

  const {
    role,
    parentEmail,
    parentName,
    teacherEmail,
    childProfile,
    language,
    parentSettings
  } = req.body as FTUECompletionRequest;

  console.info('[ftue/complete] Starting FTUE completion', {
    firebaseUid: req.user.uid,
    role,
    parentEmail,
    parentName,
    hasChildProfile: !!childProfile
  });

  // Validation
  if (!role || !['parent', 'teacher', 'kid'].includes(role)) {
    throw ApiError.badRequest('Valid role is required (parent, teacher, or kid)');
  }

  if (!parentName || !parentName.trim()) {
    throw ApiError.badRequest('Parent/guardian name is required');
  }

  const trimmedParentName = parentName.trim();

  // Parent-specific validations
  if (role === 'parent') {
    if (!parentEmail || !/^\S+@\S+\.\S+$/.test(parentEmail)) {
      throw ApiError.badRequest('Valid parent email is required');
    }
  }

  // Teacher-specific validations
  if (role === 'teacher' && teacherEmail && !/^\S+@\S+\.\S+$/.test(teacherEmail)) {
    throw ApiError.badRequest('Valid teacher email required');
  }

  // Start transaction for atomic operation
  const transaction = await sequelize.transaction();

  try {
    // 1. Create or update parent/teacher user in MariaDB
    const finalEmail = (role === 'parent' ? parentEmail : teacherEmail) || req.user.email || null;
    const normalizedEmail = finalEmail?.toLowerCase().trim() || null;

    console.info('[ftue/complete] Creating/updating user via UserService', {
      firebaseUid: req.user.uid,
      email: normalizedEmail,
      displayName: trimmedParentName,
      role
    });

    const user = await UserService.findOrCreateUser(
      {
        firebaseUid: req.user.uid,
        email: normalizedEmail,
        displayName: trimmedParentName,
        role: role === 'kid' ? 'parent' : role, // Kid role maps to parent in DB
        avatar: role === 'teacher' ? '👨‍🏫' : '👪',
        language: language || 'en',
      },
      {
        displayName: trimmedParentName,
        email: normalizedEmail
      }
    );

    console.info('[ftue/complete] User created/updated', {
      userId: user.id,
      firebaseUid: user.firebase_uid,
      displayName: user.display_name,
      email: user.email
    });

    let profile: Profile | null = null;

    // 2. Create first child profile if provided (for parent, kid, or teacher flows)
    if (childProfile) {
      const { name, avatar, age, language: childLanguage } = childProfile;

      console.info('[ftue/complete] Processing childProfile request', {
        name,
        avatar,
        age,
        childLanguage,
        userId: user.id
      });

      if (!name || !name.trim()) {
        await transaction.rollback();
        throw ApiError.badRequest('Child profile name is required');
      }

      if (!age || age < 3 || age > 17) {
        await transaction.rollback();
        throw ApiError.badRequest('Child age must be between 3 and 17');
      }

      const trimmedChildName = name.trim();

      // Check for duplicate profile name
      const existingProfile = await Profile.findOne({
        where: {
          user_id: user.id,
          name: trimmedChildName,
          is_active: true
        },
        transaction
      });

      if (existingProfile) {
        console.warn('[ftue/complete] Duplicate child profile detected, using existing', {
          userId: user.id,
          profileName: trimmedChildName,
          profileId: existingProfile.id
        });
        profile = existingProfile;
      } else {
        // Create new profile
        try {
          profile = await Profile.create({
            user_id: user.id,
            name: trimmedChildName,
            avatar: avatar || '🧒',
            age,
            age_group: getAgeGroup(age),
            language: childLanguage || language || 'en',
            parental_controls: {
              dailyTimeLimit: parentSettings?.screenTimeLimit || 60,
              contentFilters: [],
              voiceEnabled: true
            },
            allowed_categories: ['think-feel', 'logic-detectives', 'language-games'],
            current_difficulty: 'easy'
          }, { transaction });

          console.info('[ftue/complete] ✅ Child profile created successfully', {
            profileId: profile.id,
            userId: user.id,
            profileName: trimmedChildName,
            age,
            ageGroup: getAgeGroup(age)
          });
        } catch (profileError) {
          console.error('[ftue/complete] Failed to create profile:', profileError);
          await transaction.rollback();
          throw profileError;
        }
      }
    } else {
      console.warn('[ftue/complete] No childProfile data provided in request');
    }

    // Commit transaction
    await transaction.commit();
    console.info('[ftue/complete] ✅ Transaction committed successfully');

    // 3. Sync to Firestore (best-effort, non-blocking)
    // This ensures Firebase document exists and matches MariaDB
    try {
      const db = firebaseAdmin.firestore();
      const userDocRef = db.collection('users').doc(req.user.uid);

      const emailToSync = normalizedEmail || req.user.email || null;

      console.info('[ftue/complete] Preparing Firestore sync', {
        firebaseUid: req.user.uid,
        normalizedEmail: normalizedEmail,
        reqUserEmail: req.user.email,
        finalEmailToSync: emailToSync
      });

      await userDocRef.set({
        id: req.user.uid,
        firebaseUid: req.user.uid,
        emailOrPhone: emailToSync,
        displayName: trimmedParentName,
        role: role === 'kid' ? 'parent' : role,
        userType: 'player',
        subscriptionStatus: 'inactive',
        updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
        ftueCompleted: true,
        ftueCompletedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      console.info('[ftue/complete] ✅ Firestore user document synced', {
        firebaseUid: req.user.uid,
        displayName: trimmedParentName,
        emailOrPhone: emailToSync
      });
    } catch (firestoreError) {
      // Non-blocking - log error but don't fail the request
      console.error('[ftue/complete] Firestore sync failed (non-blocking):', firestoreError);
    }

    // 4. Return success response
    const response = {
      success: true,
      user: {
        id: user.id,
        firebaseUid: user.firebase_uid,
        email: user.email,
        displayName: user.display_name,
        role: user.role
      },
      profile: profile ? {
        id: profile.id,
        name: profile.name,
        avatar: profile.avatar,
        age: profile.age,
        ageGroup: profile.age_group
      } : null,
      message: 'FTUE completed successfully'
    };

    console.info('[ftue/complete] ✅ FTUE completion successful', {
      userId: user.id,
      profileId: profile?.id,
      role
    });

    res.status(201).json(response);

  } catch (error) {
    // Rollback transaction on any error
    await transaction.rollback();
    console.error('[ftue/complete] Transaction rolled back due to error:', error);
    throw error;
  }
}));

/**
 * GET /api/v1/ftue/status - Check FTUE completion status
 */
router.get('/status', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({
    where: { firebase_uid: req.user.uid }
  });

  if (!user) {
    res.json({
      completed: false,
      userExists: false
    });
    return;
  }

  const profileCount = await Profile.count({
    where: { user_id: user.id, is_active: true }
  });

  res.json({
    completed: true,
    userExists: true,
    role: user.role,
    profileCount,
    displayName: user.display_name
  });
}));

export default router;

