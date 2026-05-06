// src/pages/proyecto-detalle/ui/ProyectoDetalleScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useLocalSearchParams, Stack,router } from 'expo-router';
import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import type { ProyectoTesis } from '@entities/proyecto-tesis/model/types';

export function ProyectoDetalleScreen() {
  // Obtenemos el id de la URL
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const [proyecto, setProyecto] = useState<ProyectoTesis | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargarDetalle = async () => {
      try {
        if (!id) return;
        const data = await proyectoApi.getById(id);
        setProyecto(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error al cargar los detalles');
      } finally {
        setCargando(false);
      }
    };
    cargarDetalle();
  }, [id]);

  if (cargando) {
    return (
      <View style={styles.centro}>
        <Stack.Screen options={{ title: 'Cargando...' }} />
        <ActivityIndicator size="large" color="#1A3A5C" />
      </View>
    );
  }

  if (error || !proyecto) {
    return (
      <View style={styles.centro}>
        <Stack.Screen options={{ title: 'Error' }} />
        <Text style={styles.error}>{error || 'Proyecto no encontrado'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={styles.scroll}>
      {/* Configuramos el header de la navegación dinámicamente */}

      {/* boton de edición */}
      <Stack.Screen 
        options={{ 
          title: 'Detalle del Proyecto', 
          headerBackTitle: 'Atrás',
          headerStyle: { backgroundColor: '#1A3A5C' },
          headerTintColor: '#fff',
          headerRight: () => (
            <TouchableOpacity onPress={() => router.push(`/proyecto/editar/${proyecto.id}`)}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>Editar</Text>
            </TouchableOpacity>
          )
        }} 
      />
      <Stack.Screen options={{ title: 'Detalle del Proyecto', headerBackTitle: 'Atrás' }} />
      

      <View style={styles.tarjetaInfo}>
        <Text style={styles.titulo}>{proyecto.titulo}</Text>
        
        <Text style={styles.etiqueta}>Descripción</Text>
        <Text style={styles.valor}>{proyecto.descripcion || 'Sin descripción disponible.'}</Text>

        <Text style={styles.etiqueta}>Autores</Text>
        <Text style={styles.valor}>{proyecto.autores}</Text>

        <Text style={styles.etiqueta}>Tutor Docente</Text>
        <Text style={styles.valor}>{proyecto.tutor_docente}</Text>

        <Text style={styles.etiqueta}>Tecnologías Utilizadas</Text>
        <Text style={styles.valor}>{proyecto.tecnologias_utilizadas}</Text>

        <View style={styles.filaFechas}>
          <View style={styles.columna}>
            <Text style={styles.etiqueta}>Fecha de Inicio</Text>
            <Text style={styles.valor}>{proyecto.fecha_inicio}</Text>
          </View>
          <View style={styles.columna}>
            <Text style={styles.etiqueta}>Fecha de Fin</Text>
            <Text style={styles.valor}>{proyecto.fecha_fin || 'En progreso'}</Text>
          </View>
        </View>

        <Text style={styles.etiqueta}>Estado Actual</Text>
        <Text style={[styles.valor, { fontWeight: 'bold', color: '#1A3A5C' }]}>
          {proyecto.estado}
        </Text>

        {/* --- NUEVO: Botón para ver el PDF --- */}
        {proyecto.documento_url && (
          <TouchableOpacity 
            style={[styles.botonGithub, { backgroundColor: '#EBF5FB', marginTop: 24, marginBottom: 0 }]}
            onPress={() => Linking.openURL(proyecto.documento_url as string)}
          >
            <Text style={[styles.botonGithubTexto, { color: '#2E6DA4' }]}> Ver Documento PDF</Text>
          </TouchableOpacity>
        )}

        {/* Botón de GitHub existente (le ajusté un poco el margen para que se vean bien juntos) */}
        {proyecto.repositorio_github && (
          <TouchableOpacity 
            style={[styles.botonGithub, { marginTop: 12 }]}
            onPress={() => Linking.openURL(proyecto.repositorio_github as string)}
          >
            <Text style={styles.botonGithubTexto}>Ir al Repositorio en GitHub</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  error: { color: '#E74C3C', fontSize: 16 },
  contenedor: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { padding: 16 },
  tarjetaInfo: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  titulo: { fontSize: 20, fontWeight: 'bold', color: '#1A3A5C', marginBottom: 20 },
  etiqueta: { fontSize: 13, color: '#888', fontWeight: '600', marginTop: 12 },
  valor: { fontSize: 16, color: '#333', marginTop: 4 },
  filaFechas: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  columna: { flex: 1 },
  botonGithub: {
    marginTop: 24,
    backgroundColor: '#24292e',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  botonGithubTexto: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});