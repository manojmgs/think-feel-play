/**
 * QuestionPreviewCard — Generic question preview for upload wizards.
 *
 * Renders a read-only card showing the question as a child would see it,
 * with age-band styling and Bloom level badge. Works for any module.
 */

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { AgeBand } from './AgeBandSelector';

interface QuestionPreviewCardProps {
  title: string;
  scenario: string;
  choices: Array<{ label: string; qualityRank?: number }>;
  ageBand: AgeBand | '';
  bloomLevel: string;
  subSkill: string;
  moduleName: string;
}

const RANK_COLORS: Record<number, string> = {
  0: 'bg-green-100 text-green-800 border-green-300',
  1: 'bg-blue-100 text-blue-800 border-blue-300',
  2: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  3: 'bg-red-100 text-red-800 border-red-300',
};

export function QuestionPreviewCard({
  title,
  scenario,
  choices,
  ageBand,
  bloomLevel,
  subSkill,
  moduleName,
}: QuestionPreviewCardProps) {
  return (
    <Card className="border-2 border-dashed border-muted-foreground/30">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline">{moduleName}</Badge>
          {ageBand && <Badge variant="secondary">{ageBand}</Badge>}
          {bloomLevel && <Badge className="bg-purple-100 text-purple-800">{bloomLevel}</Badge>}
          {subSkill && <Badge variant="outline" className="text-xs">{subSkill}</Badge>}
        </div>
        <CardTitle className="text-lg mt-2">{title || '(No title)'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground whitespace-pre-line">
          {scenario || '(No scenario text)'}
        </p>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Choices ({choices.length})
          </p>
          {choices.map((choice, i) => (
            <div
              key={i}
              className={`px-3 py-2 rounded-lg border text-sm ${
                choice.qualityRank !== undefined
                  ? RANK_COLORS[choice.qualityRank] ?? 'bg-muted'
                  : 'bg-muted'
              }`}
            >
              <span>{choice.label || `Choice ${i + 1}`}</span>
              {choice.qualityRank !== undefined && (
                <span className="ml-2 text-xs opacity-70">
                  (rank: {choice.qualityRank})
                </span>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

