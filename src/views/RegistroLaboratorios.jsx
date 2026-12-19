import React from "react";
import { Card } from "react-bootstrap";
import LaboratorioParametros from "../components/LaboratorioParametros";
import logoClinica from "@/assets/logoClinica2.webp"

function RegistroLaboratorios() {
  return (
    <div className="w-full px-0 sm:px-4 md:px-8 py-6">
      <div className="w-full mb-10">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-flotante border border-borde dark:border-slate-700 overflow-hidden w-full">

          <div className="p-3 sm:p-6 min-w-0">
            {/* Encabezado */}
            <div className="w-full text-center mb-6">
              <div className="flex items-center justify-center gap-6 flex-wrap">
                <img
                  src={logoClinica}
                  alt="Logo Clínica"
                  className="h-[160px] max-w-[260px] object-contain bg-white rounded-2xl shadow-tarjeta p-2 dark:bg-slate-800"
                />
                <span className="text-3xl font-semibold text-titulo dark:text-white mb-4">
                  Registro de Laboratorio
                </span>
              </div>
              <hr className="mt-4 border-borde-campo dark:border-gray-600" />
            </div>

            {/* Contenido dinámico (formulario de parámetros) */}
            <div className="w-full">
              <LaboratorioParametros />
            </div>
          </div>
        </div>
      </div>
    </div>


  );
}

export default RegistroLaboratorios;
