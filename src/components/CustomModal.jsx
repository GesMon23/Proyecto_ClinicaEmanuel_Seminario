// Modal reutilizable de toda la aplicación. Tres usos:
//   · aviso:        <CustomModal title message type="success|error|info" onClose />   -> botón "Cerrar"
//   · confirmación: type="confirm" con onConfirm                                      -> "Confirmar" / "Cancelar"
//   · contenido:    <CustomModal title onClose>{...}</CustomModal>                    -> sin botones propios
import React from 'react';

const COLOR_TITULO = {
    success: 'text-exito-oscuro dark:text-green-400',
    error: 'text-peligro-oscuro dark:text-red-400',
    confirm: 'text-peligro-oscuro dark:text-red-400',
};
const COLOR_BOTON = {
    success: 'bg-green-700 hover:bg-green-800',
    error: 'bg-red-600 hover:bg-red-700',
};

const CustomModal = ({
    show, onClose, title, message, type = 'info', onConfirm,
    confirmText = 'Confirmar', cancelText = 'Cancelar', children,
}) => {
    if (!show) return null;
    const conContenido = children !== undefined && children !== null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={onClose}>
            <div
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-flotante w-full max-w-md mx-4"
                onClick={(e) => e.stopPropagation()}
            >
                <h4 className={`text-xl font-semibold mb-3 ${conContenido ? 'text-titulo dark:text-white' : (COLOR_TITULO[type] || 'text-titulo dark:text-white')}`}>
                    {title}
                </h4>
                {message && (
                    <p className="text-texto dark:text-gray-300 mb-4 whitespace-pre-line">{message}</p>
                )}
                {conContenido && children}
                {!conContenido && type === 'confirm' && (
                    <div className="flex justify-end gap-3 mt-5">
                        <button className="min-h-[44px] px-5 py-2 rounded-lg bg-red-600 font-semibold text-white transition-colors hover:bg-red-700" onClick={onConfirm}>
                            {confirmText}
                        </button>
                        <button className="min-h-[44px] px-5 py-2 rounded-lg border border-borde-campo bg-white font-medium text-texto transition-colors hover:bg-fila-alterna dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700" onClick={onClose}>
                            {cancelText}
                        </button>
                    </div>
                )}
                {!conContenido && type !== 'confirm' && (
                    <button
                        onClick={onClose}
                        className={`w-full min-h-[44px] py-2 px-4 rounded-lg text-white font-semibold transition-colors ${COLOR_BOTON[type] || 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                        Cerrar
                    </button>
                )}
            </div>
        </div>
    );
};

export default CustomModal;
