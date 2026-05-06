// src/features/registro-proyecto/api/createProyecto.ts
import { z } from 'zod';
import { proyectoApi } from "@entities/proyecto-tesis/api/proyectoApi";
import type { CreateProyectoDto } from "@entities/proyecto-tesis/model/types";

// Expresiones regulares personalizadas
const soloLetrasYComas = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s,]+$/;
const letrasComasYPuntos = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s,\.]+$/; // Permite el punto para "Ing."

export const proyectoSchema = z.object({
  titulo: z.string().min(1, 'El título es obligatorio'),
  descripcion: z.string().optional(),
  
  autores: z.string()
    .min(1, 'Ingresa al menos un autor')
    .regex(soloLetrasYComas, 'Solo se permiten letras y comas'),
    
  tutor_docente: z.string()
    .min(1, 'El tutor docente es obligatorio')
    .regex(letrasComasYPuntos, 'Solo letras y puntos (ej: Ing. Juan)'),
    
  tecnologias_utilizadas: z.string()
    .min(1, 'Especifica las tecnologías')
    // Nota: Si luego necesitas poner "Node.js" o "C++", quita esta línea regex
    .regex(soloLetrasYComas, 'Solo se permiten letras y comas'), 

  fecha_inicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato: AAAA-MM-DD'),
  fecha_fin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato: AAAA-MM-DD').optional().or(z.literal('')),
  repositorio_github: z.string().url('Debe ser una URL válida').optional().or(z.literal('')),
  estado: z.enum(['En Progreso', 'Completado', 'Suspendido']),
  documento_url: z.string().url('Debe ser una URL válida').optional().or(z.literal('')),
});

export type ProyectoFormData = z.infer<typeof proyectoSchema>;

export async function createProyecto(dto: CreateProyectoDto) {
  return proyectoApi.create(dto);
}