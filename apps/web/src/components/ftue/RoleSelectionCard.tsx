import { motion } from 'framer-motion';
import type { RoleCardConfig } from './roleSelection.types';

interface RoleSelectionCardProps {
  role: RoleCardConfig;
  index: number;
  onSelect: (roleId: RoleCardConfig['id']) => void;
}

/** Single interactive card for picking a role during FTUE. */
export function RoleSelectionCard({ role, index, onSelect }: RoleSelectionCardProps) {
  return (
    <motion.button
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 + index * 0.1 }}
      whileHover={{ scale: 1.02, x: 5 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(role.id)}
      className="w-full flex items-center gap-4 p-5 rounded-2xl bg-card border-2 border-border
                 shadow-kid hover:shadow-kid-lg transition-all duration-200 text-left group"
    >
      <div
        className={`w-16 h-16 rounded-xl bg-gradient-to-br ${role.gradient}
                    flex items-center justify-center text-3xl shadow-md
                    group-hover:scale-110 transition-transform`}
      >
        {role.emoji}
      </div>

      <div className="flex-1">
        <h2 className="text-xl font-bold text-foreground">{role.title}</h2>
        <p className="text-sm text-muted-foreground">{role.description}</p>
      </div>

      <motion.span
        className="text-2xl text-muted-foreground group-hover:text-primary transition-colors"
        animate={{ x: [0, 5, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        →
      </motion.span>
    </motion.button>
  );
}

