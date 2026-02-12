import { Button } from '@/components/ui/button';
import type { SkillPillarId } from '@/config/skillTaxonomyRuntime';

export interface RealWorldActivityBridgeSuggestion {
  title: string;
  description: string;
}

export interface RealWorldActivityBridgeProps {
  pillar: SkillPillarId;
  subSkillId?: string;
  playerName: string;
  onDismiss: () => void;
  onShareWithParent: (suggestion: RealWorldActivityBridgeSuggestion) => void;
}

function defaultSuggestionFor(pillar: SkillPillarId, playerName: string): RealWorldActivityBridgeSuggestion {
  switch (pillar) {
    case 'FIN':
      return {
        title: '💡 Try This at Home!',
        description: `${playerName}, you're learning about budgeting! 💰 Ask your parent to give you €10 to plan for the week. See how you decide to spend or save it!`,
      };
    case 'LIFE':
      return {
        title: '💡 Try This at Home!',
        description: `${playerName}, you're learning planning! 🏠 Make a simple plan for tomorrow: 3 things you will do in order. Then tell a parent what your plan is.`,
      };
    case 'TECH':
      return {
        title: '💡 Try This at Home!',
        description: `${playerName}, you're learning online safety! 💻 With a parent, check one app or website: What info does it ask for? Decide what is safe to share.`,
      };
    case 'CIVIC':
      return {
        title: '💡 Try This at Home!',
        description: `${playerName}, you're learning fairness! 🤝 At home, practice taking turns: pick a small game or task and try a fair turn-taking rule together.`,
      };
    default:
      return {
        title: '💡 Try This at Home!',
        description: `${playerName}, try talking about what you noticed today with a parent or teacher.`,
      };
  }
}

export function RealWorldActivityBridge({ pillar, subSkillId: _subSkillId, playerName, onDismiss, onShareWithParent }: RealWorldActivityBridgeProps) {
  const suggestion = defaultSuggestionFor(pillar, playerName);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
      <div className="w-full max-w-lg mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-amber-200">
        <div className="flex items-center justify-between bg-gradient-to-r from-amber-50 to-yellow-50 p-5">
          <div className="text-left">
            <h3 className="text-xl font-black text-amber-800">{suggestion.title}</h3>
            <p className="text-sm text-amber-700 font-medium">Real-world practice helps your brain grow.</p>
          </div>
          <Button variant="ghost" onClick={onDismiss} className="text-amber-700">
            Skip →
          </Button>
        </div>

        <div className="p-6">
          <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4 text-gray-800 leading-relaxed">
            {suggestion.description}
          </div>

          <div className="mt-6 flex gap-3">
            <Button
              onClick={() => onShareWithParent(suggestion)}
              className="flex-1 h-12 rounded-2xl bg-amber-500 hover:bg-amber-600"
            >
              📤 Send to Parent
            </Button>
            <Button
              variant="outline"
              onClick={onDismiss}
              className="flex-1 h-12 rounded-2xl"
            >
              Maybe Later
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RealWorldActivityBridge;
