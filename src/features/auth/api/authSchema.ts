import { z } from 'zod';

export const authSchema = z.object({
  email: z.string()
    .email('Ingresa un correo válido')
    .endsWith('@epn.edu.ec', 'Solo se permiten cuentas con correo institucional (@epn.edu.ec)'),
  password: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
});

export type AuthFormData = z.infer<typeof authSchema>;