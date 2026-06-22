import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Eye, Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RevisitModalProps {
  isOpen: boolean;
  levelNumber: number;
  onClose: () => void;
  onView: () => void;
  onEdit: () => void;
  allowEdit?: boolean;
}

const RevisitModal = ({ isOpen, levelNumber, onClose, onView, onEdit, allowEdit = true }: RevisitModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-sm bg-white rounded-2xl shadow-xl border-2 border-purple-200 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-purple-50 p-4 border-b border-purple-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-purple-900">
                Nivel {levelNumber} Completado
              </h2>
              <button
                onClick={onClose}
                className="p-1 rounded-full hover:bg-purple-100 text-purple-400 font-bold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <p className="text-gray-600 text-center text-sm">
                {allowEdit ? '¿Qué quieres hacer con este nivel?' : 'Puedes ver este nivel otra vez.'}
              </p>

              <div className="space-y-3">
                <Button
                  onClick={onView}
                  className="w-full h-14 text-base bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-between px-6 shadow-md shadow-blue-200"
                >
                  <span className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Solo mirar
                  </span>
                  <span className="text-xs opacity-80">(Seguro)</span>
                </Button>

                {allowEdit && (
                  <>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-100" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-2 text-muted-foreground">O</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                        <Button
                          onClick={onEdit}
                          variant="outline"
                          className="w-full h-14 text-base border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300 text-orange-700 flex items-center justify-between px-6 group"
                        >
                          <span className="flex items-center gap-2">
                            <Pencil className="h-5 w-5 group-hover:scale-110 transition-transform" />
                            Editar Construcción
                          </span>
                          <AlertTriangle className="h-4 w-4 text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Button>

                        <div className="bg-orange-50 p-2 rounded-lg border border-orange-100 flex gap-2 items-start">
                            <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                            <span className="text-[10px] text-orange-800 leading-tight">
                                <strong>Advertencia:</strong> Editar niveles anteriores puede romper construcciones de niveles posteriores que dependen de ellos.
                            </span>
                        </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default RevisitModal;
