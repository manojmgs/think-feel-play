export interface MatchedProjectFile {
  path: string;
  score: number;
  excerpt: string;
}

export interface ProjectContextSearchResult {
  keywords: string[];
  repoSummary: string;
  matchedFiles: MatchedProjectFile[];
}

export function buildRepoSummary(repoRoot: string): string;
export function searchProjectContext(
  repoRoot: string,
  query: string,
  maxFiles?: number,
): ProjectContextSearchResult;
