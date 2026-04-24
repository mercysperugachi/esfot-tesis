// src/features/editar-proyecto/ui/EditarProyectoForm.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { ProyectoTesis, EstadoProyecto } from '@entities/proyecto-tesis/model/types';
import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
// Importamos el nuevo esquema de Zod en lugar de validateProyecto
import { proyectoSchema, type ProyectoFormData } from '@features/registro-proyecto/api/createProyecto'; 

const ESTADOS: EstadoProyecto[] = ['En Progreso', 'Completado', 'Suspendido'];

interface Props {
  proyecto: ProyectoTesis; // Recibimos el proyecto original
  onSuccess?: () => void;
}

export function EditarProyectoForm({ proyecto, onSuccess }: Props) {
  const [cargando, setCargando] = useState(false);

  // Inicializamos React Hook Form con los datos pre-llenados del proyecto
  const { control, handleSubmit, watch, setValue } = useForm<ProyectoFormData>({
    resolver: zodResolver(proyectoSchema),
    defaultValues: {
      titulo: proyecto.titulo,
      descripcion: proyecto.descripcion || '',
      autores: proyecto.autores,
      tutor_docente: proyecto.tutor_docente,
      tecnologias_utilizadas: proyecto.tecnologias_utilizadas,
      fecha_inicio: proyecto.fecha_inicio,
      fecha_fin: proyecto.fecha_fin || '',
      repositorio_github: proyecto.repositorio_github || '',
      estado: proyecto.estado,
    },
    mode: 'onChange',
  });

  const estadoActual = watch('estado');

  const onSubmit = async (data: ProyectoFormData) => {
    try {
      setCargando(true);
      await proyectoApi.update(proyecto.id, data as any);
      Alert.alert('¡Actualizado!', 'Los cambios se guardaron correctamente.', [
        { text: 'OK', onPress: () => onSuccess?.() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el proyecto.');
    } finally {
      setCargando(false);
    }
  };

  // Componente de texto enlazado a React Hook Form
  const CampoRHF = ({ name, label, placeholder, multiline = false, keyboardType = 'default' }: any) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <View style={styles.campoContenedor}>
          <Text style={styles.etiqueta}>{label}</Text>
          <TextInput
            style={[styles.input, multiline && styles.inputMultiline, error && styles.inputError]}
            placeholder={placeholder}
            placeholderTextColor="#999"
            value={value}
            onChangeText={onChange}
            multiline={multiline}
            numberOfLines={multiline ? 3 : 1}
            keyboardType={keyboardType}
            autoCapitalize={name === 'repositorio_github' ? 'none' : 'sentences'}
          />
          {error && <Text style={styles.textoError}>{error.message}</Text>}
        </View>
      )}
    />
  );

  // Componente para manejar el DatePicker nativo
  const CampoFechaRHF = ({ name, label }: { name: keyof ProyectoFormData, label: string }) => {
    const [show, setShow] = useState(false);

    return (
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value }, fieldState: { error } }) => {
          const dateObj = value ? new Date(`${value}T12:00:00`) : new Date();

          const onDateChange = (event: any, selectedDate?: Date) => {
            setShow(Platform.OS === 'ios');
            if (event.type === 'set' && selectedDate) {
              const formatted = selectedDate.toISOString().split('T')[0];
              onChange(formatted);
            }
          };

          return (
            <View style={styles.campoContenedor}>
              <Text style={styles.etiqueta}>{label}</Text>
              <TouchableOpacity 
                style={[styles.input, error && styles.inputError, { justifyContent: 'center' }]} 
                onPress={() => setShow(true)}
              >
                <Text style={{ color: value ? '#1A1A1A' : '#999' }}>
                  {value || 'Toca para seleccionar fecha...'}
                </Text>
              </TouchableOpacity>
              {show && (
                <DateTimePicker value={dateObj} mode="date" display="default" onChange={onDateChange} />
              )}
              {error && <Text style={styles.textoError}>{error.message}</Text>}
            </View>
          );
        }}
      />
    );
  };

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <CampoRHF name="titulo" label="Título del Proyecto *" placeholder="Ej: Sistema de gestión..." />
      <CampoRHF name="descripcion" label="Descripción" placeholder="Describe brevemente..." multiline />
      <CampoRHF name="autores" label="Autores * (separa con comas)" placeholder="Ej: Ana Torres, Luis Pérez" />
      <CampoRHF name="tutor_docente" label="Tutor Docente *" placeholder="Ej: Ing. Juan Carlos Gonzalez Msc." />
      <CampoRHF name="tecnologias_utilizadas" label="Tecnologías Utilizadas *" placeholder="Ej: React Native, PostgreSQL" />
      
      <CampoFechaRHF name="fecha_inicio" label="Fecha de Inicio *" />
      <CampoFechaRHF name="fecha_fin" label="Fecha de Fin" />

      <CampoRHF name="repositorio_github" label="Repositorio GitHub" placeholder="https://github.com/..." keyboardType="url" />

      <View style={styles.campoContenedor}>
        <Text style={styles.etiqueta}>Estado del Proyecto</Text>
        <View style={styles.estadoContenedor}>
          {ESTADOS.map(est => (
            <TouchableOpacity
              key={est}
              style={[styles.estadoBoton, estadoActual === est && styles.estadoBotonActivo]}
              onPress={() => setValue('estado', est)}
            >
              <Text style={[styles.estadoTexto, estadoActual === est && styles.estadoTextoActivo]}>{est}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.botonGuardar, cargando && styles.botonDeshabilitado]}
        onPress={handleSubmit(onSubmit)}
        disabled={cargando}
      >
        {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Guardar Cambios</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

// ── ESTILOS ──────────────────────────────────────────────────
const AZUL = '#1A3A5C';
const AZUL_CLARO = '#2E6DA4';

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F5F7FA' }, scroll: { padding: 20, paddingBottom: 40 },
  campoContenedor: { marginBottom: 16 }, etiqueta: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#DDE2E8', borderRadius: 8, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 12 : 10, fontSize: 15, color: '#1A1A1A' },
  inputMultiline: { height: 80, textAlignVertical: 'top', paddingTop: 10 }, inputError: { borderColor: '#E74C3C', borderWidth: 1.5 },
  textoError: { color: '#E74C3C', fontSize: 12, marginTop: 4 }, estadoContenedor: { flexDirection: 'row', gap: 10 },
  estadoBoton: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#DDE2E8', backgroundColor: '#fff', alignItems: 'center' },
  estadoBotonActivo: { backgroundColor: AZUL_CLARO, borderColor: AZUL_CLARO }, estadoTexto: { fontSize: 13, color: '#555' },
  estadoTextoActivo: { color: '#fff', fontWeight: '700' },
  botonGuardar: { backgroundColor: AZUL, borderRadius: 10, paddingVertical: 16, alignItems: 'center', marginTop: 10 },
  botonDeshabilitado: { opacity: 0.6 }, botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
});