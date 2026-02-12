import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ConversationPill } from './ConversationPill';

export interface RecentSessionData {
  id: string;
  gameType: string;
  date: string;
  score: number;
  duration: number;
  skillsPracticed: string[];
}

// Helper to format "2 hours ago"
function timeAgo(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

// Generate prompt based on game type and skills
// In a real app, this would come from the AI backend or a rich config
function generatePrompt(session: RecentSessionData): string {
  const game = session.gameType.toLowerCase();

  if (game.includes('hanoi')) {
    return "How did you figure out which ring to move first?";
  }
  if (game.includes('sudoku')) {
    return "What pattern helped you find the missing pieces?";
  }
  if (game.includes('language') || game.includes('bee')) {
    return "Can you teach me a new word you learned today?";
  }
  if (game.includes('think') || game.includes('feel')) {
    return "How did the character feel when that happened?";
  }
  if (game.includes('santa')) {
    return "How did you plan the best route for Santa?";
  }

  return `What was the most fun part of ${session.gameType.replace(/-/g, ' ')}?`;
}

export function RecentActivityCard({ session }: { session: RecentSessionData }) {
  const prompt = generatePrompt(session);

  // Clamp score to 0-100 range to prevent display bugs
  const displayScore = Math.max(0, Math.min(100, session.score));

  // Mapping game types to nice names & emojis
  const gameDisplay: Record<string, {name: string, emoji: string}> = {
    'tower-hanoi': { name: 'Tower of Hanoi', emoji: '🗼' },
    'spanish-sudoku': { name: 'Language Sudoku', emoji: '🌍' },
    'languagebee': { name: 'Language Bee', emoji: '🐝' },
    'languagebee-flashcard': { name: 'Word Match', emoji: '🃏' },
    'meanings': { name: 'Word Recall', emoji: '🧠' },
    'think-feel': { name: 'Think & Feel', emoji: '❤️' },
    'logic-detectives': { name: 'Logic Detectives', emoji: '🔍' },
    'santa-delivery': { name: "Santa's Delivery", emoji: '🎅' },
  };

  const display = gameDisplay[session.gameType] || {
    name: session.gameType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), // Title Case
    emoji: '🎮'
  };

  return (
    <Card className="p-4 mb-3 border-l-4 border-l-indigo-400 shadow-sm relative overflow-hidden bg-white">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{display.emoji}</span>
          <div>
            <h4 className="font-bold text-slate-800 text-sm leading-tight">{display.name}</h4>
            <div className="flex items-center gap-2 text-xs text-slate-500">
               <Clock className="w-3 h-3" />
               <span>{Math.ceil(session.duration / 60)} min</span>
               <span>•</span>
               <span className={displayScore >= 80 ? "text-green-600 font-bold" : "text-slate-600"}>
                 Score: {displayScore}%
               </span>
            </div>
          </div>
        </div>
        <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
          {timeAgo(session.date)}
        </span>
      </div>

      {session.skillsPracticed && session.skillsPracticed.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3 ml-9">
          {session.skillsPracticed.slice(0, 3).map((skill, i) => (
             <Badge key={i} variant="secondary" className="text-[10px] h-5 bg-slate-100 text-slate-600 font-normal">
               {skill.replace(/_/g, ' ')}
             </Badge>
          ))}
        </div>
      )}

      {/* Contextual Conversation Pill */}
      <div className="ml-1">
        <ConversationPill
          prompt={prompt}
          gameType={session.gameType}
          onMarkAsked={() => console.log('Asked about session:', session.id)}
        />
      </div>
    </Card>
  );
}
