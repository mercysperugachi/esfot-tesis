// src/widgets/proyecto-card/ProyectoCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Alert } from 'react-native';
import { router } from 'expo-router';
import type { ProyectoTesis } from '@entities/proyecto-tesis/model/types';
import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';

const BADGE_COLOR: Record<string, string> = {
  'En Progreso': '#3498DB',
  'Completado':  '#27AE60',
  'Suspendido':  '#E74C3C',
};

interface Props {
  proyecto: ProyectoTesis;
  onDelete?: () => void; // Recibimos la función para recargar la lista
}

export function ProyectoCard({ proyecto, onDelete }: Props) {
  const abrirRepo = () => {
    if (proyecto.repositorio_github)
      Linking.openURL(proyecto.repositorio_github);
  };

  const irAlDetalle = () => {
    router.push(`/proyecto/${proyecto.id}`);
  };

  // Función de confirmación nativa
  const confirmarEliminacion = () => {
    Alert.alert(
      'Eliminar Proyecto',
      `¿Estás seguro de que deseas borrar "${proyecto.titulo}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' }, // Botón inofensivo
        {
          text: 'Eliminar',
          style: 'destructive', // Lo pinta de rojo en iOS
          onPress: async () => {
            try {
              await proyectoApi.delete(proyecto.id);
              onDelete?.(); // Recarga la lista
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el proyecto.');
            }
          }
        }
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.tarjeta} activeOpacity={0.7} onPress={irAlDetalle}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo} numberOfLines={2}>{proyecto.titulo}</Text>
        <View style={[styles.badge, { backgroundColor: BADGE_COLOR[proyecto.estado] }]}>
          <Text style={styles.badgeTexto}>{proyecto.estado}</Text>
        </View>
      </View>

      <Text style={styles.etiqueta}>Autores</Text>
      <Text style={styles.valor}>{proyecto.autores}</Text>

      <Text style={styles.etiqueta}>Tutor Docente</Text>
      <Text style={styles.valor}>{proyecto.tutor_docente}</Text>

      <Text style={styles.etiqueta}>Tecnologías</Text>
      <Text style={styles.valor}>{proyecto.tecnologias_utilizadas}</Text>

      <View style={styles.filaFechas}>
        <View style={styles.fecha}>
          <Text style={styles.etiqueta}>Inicio</Text>
          <Text style={styles.valor}>{proyecto.fecha_inicio}</Text>
        </View>
        {proyecto.fecha_fin && (
          <View style={styles.fecha}>
            <Text style={styles.etiqueta}>Fin</Text>
            <Text style={styles.valor}>{proyecto.fecha_fin}</Text>
          </View>
        )}
      </View>

      {/* Fila de Botones de Acción */}
      <View style={styles.filaBotones}>
        {proyecto.repositorio_github ? (
          <TouchableOpacity style={styles.repoBoton} onPress={abrirRepo}>
            <Text style={styles.repoTexto}>GitHub →</Text>
          </TouchableOpacity>
        ) : <View /> /* View vacío para empujar el botón de eliminar a la derecha */} 

        <TouchableOpacity style={styles.deleteBoton} onPress={confirmarEliminacion}>
          <Text style={styles.deleteTexto}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tarjeta: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  titulo: { fontSize: 16, fontWeight: '700', color: '#1A3A5C', flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeTexto: { color: '#fff', fontSize: 11, fontWeight: '700' },
  etiqueta: { fontSize: 11, color: '#888', fontWeight: '600', marginTop: 8 },
  valor: { fontSize: 14, color: '#333', marginTop: 2 },
  filaFechas: { flexDirection: 'row', gap: 24 }, fecha: { flex: 1 },
  
  // Estilos de la nueva fila de botones
  filaBotones: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  repoBoton: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#EBF5FB', borderRadius: 8 },
  repoTexto: { color: '#2E6DA4', fontSize: 13, fontWeight: '600' },
  deleteBoton: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#FDEDEC', borderRadius: 8 },
  deleteTexto: { color: '#E74C3C', fontSize: 13, fontWeight: '600' },
});