import { motion } from 'framer-motion';

interface RoleSelectionHeaderProps {
  title: string;
  subtitle: string;
}

/** Animated welcome header for the FTUE role selection step. */
export function RoleSelectionHeader({ title, subtitle }: RoleSelectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-center mb-6"
    >
      <motion.span
        className="text-5xl mb-4 block"
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
      >
        👋
      </motion.span>
      <h1 className="text-3xl sm:text-4xl font-black text-foreground mb-2">{title}</h1>
      <p className="text-lg text-muted-foreground">{subtitle}</p>
    </motion.div>
  );
}

