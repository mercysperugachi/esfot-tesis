import { supabase } from "@shared/api/supabase";
import type { CreateProyectoDto, ProyectoTesis } from "../model/types";

const TABLE = "proyectos_tesis";

export const proyectoApi = {
  /** Obtiene todos los proyectos ordenados por fecha de creación */
  async getAll(): Promise<ProyectoTesis[]> {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[proyectoApi.getAll]", error.message);
      throw new Error(error.message);
    }
    return data ?? [];
  },

  /** Obtiene un proyecto por su ID */
  async getById(id: string): Promise<ProyectoTesis> {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  /** Crea un nuevo proyecto de tesis */
  async create(dto: CreateProyectoDto): Promise<ProyectoTesis> {
    const payload: CreateProyectoDto = { ...dto };

    // Evita enviar strings vacios a columnas opcionales (ej. fecha/date).
    if (!payload.fecha_fin?.trim()) delete payload.fecha_fin;
    if (!payload.repositorio_github?.trim()) delete payload.repositorio_github;

    const { data, error } = await supabase
      .from(TABLE)
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error("[proyectoApi.create]", error.message);
      throw new Error(error.message);
    }
    return data;
  },

  /** Busca proyectos SÓLO por título (Reto 1) */
  async search(query: string): Promise<ProyectoTesis[]> {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .ilike('titulo', `%${query}%`) // Usamos ilike en lugar de or()
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data ?? [];
  },


  /** Actualiza un proyecto existente (Reto 3) */

  async update(id: string, dto: import('../model/types').UpdateProyectoDto): Promise<ProyectoTesis> {
    const payload = { ...dto };
    
    // Evitamos enviar strings vacíos a columnas de tipo fecha
    if (!payload.fecha_fin?.trim()) delete payload.fecha_fin;
    if (!payload.repositorio_github?.trim()) delete payload.repositorio_github;

    const { data, error } = await supabase
      .from(TABLE)
      .update(payload)
      .eq("id", id) // Buscamos por ID
      .select()
      .single();

    if (error) {
      console.error("[proyectoApi.update]", error.message);
      throw new Error(error.message);
    }
    return data;
  },

  /** Elimina un proyecto por su ID (Reto 4) */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from(TABLE)
      .delete()
      .eq("id", id); // Busca exactamente esa fila y bórrala

    if (error) {
      console.error("[proyectoApi.delete]", error.message);
      throw new Error(error.message);
    }
  }
};