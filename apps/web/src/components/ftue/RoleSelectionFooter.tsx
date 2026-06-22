import { motion } from 'framer-motion';

interface RoleSelectionFooterProps {
  demoPrompt: string;
  demoActionLabel: string;
  accountPrompt: string;
  signInLabel: string;
  onTryDemo?: () => void;
  onSignIn?: () => void;
  onFeedback: () => void;
}

/** Footer CTAs for demo preview and account sign-in on the role screen. */
export function RoleSelectionFooter({
  demoPrompt,
  demoActionLabel,
  accountPrompt,
  signInLabel,
  onTryDemo,
  onSignIn,
  onFeedback,
}: RoleSelectionFooterProps) {
  return (
    <>
      {onTryDemo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full mt-4"
        >
          <div className="text-center mb-3">
            <span className="text-sm text-muted-foreground">{demoPrompt}</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              onFeedback();
              onTryDemo();
            }}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500
                       text-white font-bold text-lg shadow-lg hover:shadow-xl
                       transition-all duration-200 flex items-center justify-center gap-2"
          >
            {demoActionLabel}
          </motion.button>
        </motion.div>
      )}

      {onSignIn && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="w-full mt-3"
        >
          <p className="text-sm text-center text-muted-foreground">
            {accountPrompt}{' '}
            <button
              type="button"
              className="text-primary hover:underline font-semibold"
              onClick={() => {
                onFeedback();
                onSignIn();
              }}
            >
              {signInLabel}
            </button>
          </p>
        </motion.div>
      )}
    </>
  );
}

