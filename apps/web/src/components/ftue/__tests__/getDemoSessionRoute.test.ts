import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getDemoSessionRoute, readDemoSessionMetadata } from '../ftueState';
import { FtueRoute } from '../ftue.constants';

/**
 * P0 REGRESSION TEST: getDemoSessionRoute returns correct route per demo role
 * Verifies that demo metadata role is never mutated
 */
describe('getDemoSessionRoute - P0 Regression Test', () => {
  const DEMO_METADATA_KEY = 'pequemente_demo_metadata';

  beforeEach(() => {
    // Clear all storage before each test
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should return kid home route when demo role is kid', () => {
    // Arrange
    const metadata = {
      isDemo: true,
      role: 'kid' as const,
      demoProfileId: 'demo-kid-1',
    };
    localStorage.setItem(DEMO_METADATA_KEY, JSON.stringify(metadata));

    // Act
    const route = getDemoSessionRoute();

    // Assert
    expect(route).toBe(FtueRoute.KidHome);

    // Verify metadata not mutated
    const stored = JSON.parse(localStorage.getItem(DEMO_METADATA_KEY)!);
    expect(stored.role).toBe('kid');
  });

  it('should return parent dashboard route when demo role is parent', () => {
    // Arrange
    const metadata = {
      isDemo: true,
      role: 'parent' as const,
      demoEmail: 'parent@demo.local',
    };
    localStorage.setItem(DEMO_METADATA_KEY, JSON.stringify(metadata));

    // Act
    const route = getDemoSessionRoute();

    // Assert
    expect(route).toBe(FtueRoute.ParentDashboard);

    // Verify metadata not mutated
    const stored = JSON.parse(localStorage.getItem(DEMO_METADATA_KEY)!);
    expect(stored.role).toBe('parent');
  });

  it('should return teacher dashboard route when demo role is teacher', () => {
    // Arrange
    const metadata = {
      isDemo: true,
      role: 'teacher' as const,
      demoEmail: 'teacher@demo.local',
    };
    localStorage.setItem(DEMO_METADATA_KEY, JSON.stringify(metadata));

    // Act
    const route = getDemoSessionRoute();

    // Assert
    expect(route).toBe(FtueRoute.TeacherDashboard);

    // Verify metadata not mutated
    const stored = JSON.parse(localStorage.getItem(DEMO_METADATA_KEY)!);
    expect(stored.role).toBe('teacher');
  });

  it('should return null when demo metadata not present', () => {
    // Act
    const route = getDemoSessionRoute();

    // Assert
    expect(route).toBeNull();
  });

  it('should return null when demo metadata isDemo is false', () => {
    // Arrange
    const metadata = {
      isDemo: false,
      role: 'kid' as const,
    };
    localStorage.setItem(DEMO_METADATA_KEY, JSON.stringify(metadata));

    // Act
    const route = getDemoSessionRoute();

    // Assert
    expect(route).toBeNull();
  });

  it('should preserve originalRole through multiple getDemoSessionRoute calls', () => {
    // Arrange
    const originalMetadata = {
      isDemo: true,
      role: 'kid' as const,
      originalRole: 'kid', // If implemented in future
      demoProfileId: 'demo-kid-1',
    };
    localStorage.setItem(DEMO_METADATA_KEY, JSON.stringify(originalMetadata));

    // Act
    getDemoSessionRoute(); // First call
    const firstRead = readDemoSessionMetadata();
    getDemoSessionRoute(); // Second call
    const secondRead = readDemoSessionMetadata();

    // Assert
    expect(firstRead?.role).toBe('kid');
    expect(secondRead?.role).toBe('kid');
    expect(firstRead?.role).toBe(secondRead?.role); // Role unchanged across calls
  });

  it('should handle corrupted metadata gracefully', () => {
    // Arrange - set corrupted JSON
    localStorage.setItem(DEMO_METADATA_KEY, '{invalid json}');

    // Act
    const route = getDemoSessionRoute();

    // Assert
    expect(route).toBeNull(); // Should return null, not throw
  });
});

