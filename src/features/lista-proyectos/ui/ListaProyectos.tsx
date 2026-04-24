// src/features/lista-proyectos/ui/ListaProyectos.tsx
import { proyectoApi } from "@entities/proyecto-tesis/api/proyectoApi";
import type { ProyectoTesis } from "@entities/proyecto-tesis/model/types";
import { ProyectoCard } from "@widgets/proyecto-card/ProyectoCard";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text } from "react-native";

// Añadimos una prop opcional para recibir el texto de búsqueda
interface Props {
  searchQuery?: string;
}

export function ListaProyectos({ searchQuery = '' }: Props) {
  const [proyectos, setProyectos] = useState<ProyectoTesis[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const primeraEntrada = useRef(true);

  const cargarProyectos = useCallback(async (silent = false) => {
    if (!silent) setCargando(true);
    setError(null);

    try {
      let data;
      // Validamos si hay texto para buscar, sino traemos todos
      if (searchQuery.trim().length > 0) {
        data = await proyectoApi.search(searchQuery.trim());
      } else {
        data = await proyectoApi.getAll();
      }
      setProyectos(data);
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : "Error desconocido";
      setError(mensaje);
    } finally {
      if (!silent) setCargando(false);
    }
  }, [searchQuery]); // <- Es vital agregar searchQuery a las dependencias

  useEffect(() => {
    cargarProyectos();
  }, [cargarProyectos]);

  useFocusEffect(
    useCallback(() => {
      if (primeraEntrada.current) {
        primeraEntrada.current = false;
        return;
      }
      cargarProyectos(true);
    }, [cargarProyectos]),
  );

  if (cargando)
    return <ActivityIndicator size="large" color="#1A3A5C" style={styles.centro} />;

  if (error)
    return <Text style={styles.error}>Error al cargar proyectos: {error}</Text>;

  if (proyectos.length === 0)
    return <Text style={styles.vacio}>No se encontraron proyectos.</Text>;

  return (
    <FlatList
      data={proyectos}
      keyExtractor={(p) => p.id}
      // Al eliminar un proyecto, recargamos la lista en modo silencioso para no mostrar el indicador
      renderItem={({ item }) => (
        <ProyectoCard 
          proyecto={item} 
          onDelete={() => cargarProyectos(true)} 
        />
      )}
      contentContainerStyle={styles.lista}
    />
  );
}

const styles = StyleSheet.create({
  lista: { padding: 16 },
  centro: { flex: 1, justifyContent: "center", marginTop: 40 },
  error: { color: "#E74C3C", textAlign: "center", padding: 20 },
  vacio: { color: "#888", textAlign: "center", padding: 40 },
});