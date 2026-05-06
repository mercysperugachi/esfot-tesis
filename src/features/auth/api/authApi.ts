import { supabase } from "@shared/api/supabase";

export const authApi = {
  async signIn(email: string, password: string) {
    // Supabase gestiona internamente los JWT al iniciar sesión
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return data;
  },

  async signUp(email: string, password: string) {
    // Restricción estricta: Solo correos institucionales
    if (!email.endsWith('@epn.edu.ec')) {
      throw new Error("Solo se permiten cuentas con correo institucional (@epn.edu.ec).");
    }
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    return data;
  },
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message)
  }
};