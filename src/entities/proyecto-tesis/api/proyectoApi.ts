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

    // Evita enviar strings vacios a columnas opcionales.
    if (!payload.fecha_fin?.trim()) delete payload.fecha_fin;
    if (!payload.repositorio_github?.trim()) delete payload.repositorio_github;
    if (!payload.documento_url?.trim()) delete payload.documento_url;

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

  /** Busca proyectos SÓLO por título */
  async search(query: string): Promise<ProyectoTesis[]> {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .ilike('titulo', `%${query}%`)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data ?? [];
  },

  /** Actualiza un proyecto existente */
  async update(id: string, dto: import('../model/types').UpdateProyectoDto): Promise<ProyectoTesis> {
    const payload = { ...dto };
    
    // Evitamos enviar strings vacíos
    if (!payload.fecha_fin?.trim()) delete payload.fecha_fin;
    if (!payload.repositorio_github?.trim()) delete payload.repositorio_github;
    if (!payload.documento_url?.trim()) delete payload.documento_url;

    const { data, error } = await supabase
      .from(TABLE)
      .update(payload)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("[proyectoApi.update]", error.message);
      throw new Error(error.message);
    }
    return data;
  },

  /** Elimina un proyecto por su ID */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from(TABLE)
      .delete()
      .eq("id", id);

    if (error) {
      console.error("[proyectoApi.delete]", error.message);
      throw new Error(error.message);
    }
  },

  /** Sube un PDF a Supabase Storage usando FormData (Especial para React Native) */
  async uploadPdf(fileUri: string, fileName: string): Promise<string> {
    try {
      const filePath = `proyectos/${Date.now()}_${fileName}`;

      // En React Native, la forma correcta de subir archivos físicos es con FormData
      const formData = new FormData();
      formData.append('file', {
        uri: fileUri,
        name: fileName,
        type: 'application/pdf',
      } as any); // Usamos "as any" para que TypeScript no se queje de la sintaxis nativa

      const { data, error } = await supabase.storage
        .from('documentos')
        .upload(filePath, formData);

      if (error) {
        throw new Error(error.message);
      }
      
      const { data: { publicUrl } } = supabase.storage
        .from('documentos')
        .getPublicUrl(filePath);
        
      return publicUrl;
    } catch (error: any) {
      throw new Error(error.message || "Error de red al subir el archivo.");
    }
  }
};