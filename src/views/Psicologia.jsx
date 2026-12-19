import React, { useState } from 'react';
import CustomModal from '@/components/CustomModal';
import ConsultaPsicologia from '../components/ConsultaPsicologia';
import { useAviso } from '@/hooks/useAviso';
import PantallaRegistro from './registro/PantallaRegistro';
import BuscadorPacienteRegistro from './registro/BuscadorPacienteRegistro';
import FormularioEvaluacion from './psicologia/FormularioEvaluacion';
import { EVALUACION_VACIA, buscarPaciente, guardarEvaluacion, puntajeValido } from './psicologia/psicologia';

const Psicologia = () => {
  const [paciente, setPaciente] = useState(null);
  const [noafiliacion, setNoAfiliacion] = useState("");
  const [evaluacion, setEvaluacion] = useState(EVALUACION_VACIA);
  const { modal, mostrar } = useAviso();

  const limpiarFormulario = () => {
    setNoAfiliacion("");
    setPaciente(null);
    setEvaluacion(EVALUACION_VACIA);
  };

  const handleBuscar = async () => {
    setPaciente(null);
    if (!noafiliacion) {
      mostrar('error', 'Campo requerido', 'Ingrese un número de afiliación.');
      return;
    }
    const { paciente: encontrado, titulo, mensaje } = await buscarPaciente(noafiliacion);
    if (encontrado) setPaciente(encontrado);
    else mostrar('error', titulo, mensaje);
  };

  const cambiar = (campo, valor) => setEvaluacion((prev) => ({ ...prev, [campo]: valor }));
  // Los puntajes KDQOL solo aceptan hasta 3 enteros y 2 decimales
  const cambiarPuntaje = (campo, valor) => { if (puntajeValido(valor)) cambiar(campo, valor); };

  const guardar = async (e) => {
    e.preventDefault();
    if (!paciente || !evaluacion.motivo_consulta) {
      mostrar('error', 'Campos requeridos', 'Por favor complete todos los campos obligatorios.');
      return;
    }
    try {
      const { guardada, idInforme } = await guardarEvaluacion(noafiliacion, evaluacion);
      if (guardada) {
        mostrar('success', 'Éxito', idInforme
          ? `Evaluación psicológica guardada exitosamente. ID: ${idInforme}`
          : 'Evaluación psicológica guardada exitosamente.');
        limpiarFormulario();
      }
    } catch (error) {
      console.error('Error al guardar evaluación:', error);
      mostrar('error', 'Error', 'Error al guardar la evaluación psicológica.');
    }
  };

  const registro = (
    <form onSubmit={guardar} className="space-y-6">
      {/* El mismo buscador que Nutrición */}
      <BuscadorPacienteRegistro
        paciente={paciente}
        noAfiliacion={noafiliacion}
        onCambio={setNoAfiliacion}
        onBuscar={handleBuscar}
        onLimpiar={limpiarFormulario}
      />

      {paciente && <FormularioEvaluacion ev={evaluacion} onCambio={cambiar} onPuntaje={cambiarPuntaje} />}
    </form>
  );

  return (
    <>
      <PantallaRegistro modulo="psicologia" titulo="Psicología" registro={registro} consulta={<ConsultaPsicologia />} />
      <CustomModal {...modal} />
    </>
  );
};

export default Psicologia;
