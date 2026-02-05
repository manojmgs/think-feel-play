import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChildStoryData {
  id: string | number;
  name: string;
  avatar: string;
  isActive: boolean;
  todayActivity: number; // 0 (none) to 4 (full ring)
  hasNewInsight?: boolean;
}

interface ChildStoryBubblesProps {
  children: ChildStoryData[];
  onSelect: (id: string | number) => void;
  onAddChild: () => void;
  onDeleteChild?: (id: string | number) => void;
}

export function ChildStoryBubbles({ children, onSelect, onAddChild, onDeleteChild }: ChildStoryBubblesProps) {
  return (
    <div className="w-full overflow-x-auto pb-4 pt-2 hide-scrollbar">
      <div className="flex items-start gap-4 px-2 min-w-max">
        {children.map((child) => (
          <div
            key={String(child.id)}
            className="group flex flex-col items-center gap-1.5 relative"
          >
            {/* Delete Button (shows on hover, only if more than 1 child) */}
            {children.length > 1 && onDeleteChild && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteChild(child.id);
                }}
                className="absolute -top-1 -right-1 z-10 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                title={`Delete ${child.name}`}
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}

            <button
              onClick={() => onSelect(child.id)}
              className="flex flex-col items-center gap-1.5 focus:outline-none"
            >
              {/* Avatar Ring Container */}
              <div className={cn(
                "relative p-[3px] rounded-full transition-all duration-300",
                child.isActive
                  ? "bg-gradient-to-tr from-primary to-purple-500 scale-105 shadow-md"
                  : "bg-transparent hover:bg-slate-100"
              )}>

              {/* Activity Ring (SVG implementation for precise segments could go here, using border trick for now) */}
              <div className={cn(
                "relative rounded-full p-0.5 bg-white",
                // Simulate activity ring with border color if active, else grey
                !child.isActive && child.todayActivity > 0 ? "ring-2 ring-primary/40 ring-offset-2" : ""
              )}>
                <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-3xl shadow-sm border border-slate-100 overflow-hidden">
                  <span className="transform transition-transform group-hover:scale-110">
                    {child.avatar}
                  </span>
                </div>
              </div>

              {/* Notification Dot */}
              {child.hasNewInsight && (
                <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
              )}
            </div>

            {/* Name Label */}
            <span className={cn(
              "text-xs font-medium truncate max-w-[80px] transition-colors",
              child.isActive ? "text-primary font-bold" : "text-slate-600"
            )}>
              {child.name}
            </span>
            </button>
          </div>
        ))}

        {/* Add Child Button */}
        <button
          onClick={onAddChild}
          className="group flex flex-col items-center gap-1.5 focus:outline-none"
        >
          <div className="w-[70px] h-[70px] rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 hover:border-primary hover:text-primary hover:bg-slate-50 transition-all">
            <Plus className="w-6 h-6" />
          </div>
          <span className="text-xs font-medium text-slate-500 group-hover:text-primary">Add</span>
        </button>
      </div>
    </div>
  );
}
