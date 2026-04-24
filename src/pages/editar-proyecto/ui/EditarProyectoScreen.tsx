// src/pages/editar-proyecto/ui/EditarProyectoScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import type { ProyectoTesis } from '@entities/proyecto-tesis/model/types';
import { EditarProyectoForm } from '@features/editar-proyecto/ui/EditarProyetoForm';

export function EditarProyectoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [proyecto, setProyecto] = useState<ProyectoTesis | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarProyecto = async () => {
      try {
        if (!id) return;
        const data = await proyectoApi.getById(id);
        setProyecto(data);
      } catch (e) {
        console.error(e);
      } finally {
        setCargando(false);
      }
    };
    cargarProyecto();
  }, [id]);

  if (cargando) return <ActivityIndicator size="large" color="#1A3A5C" style={styles.centro} />;
  if (!proyecto) return <Text style={styles.centro}>Error al cargar el proyecto.</Text>;

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: 'Editar Proyecto', headerBackTitle: 'Cancelar' }} />
      {/* Al guardar con éxito, volvemos al Home (o a la pantalla anterior) */}
      <EditarProyectoForm proyecto={proyecto} onSuccess={() => router.navigate('/')} />
    </View>
  );
}

const styles = StyleSheet.create({ centro: { flex: 1, justifyContent: 'center', alignItems: 'center' }});