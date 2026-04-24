// src/features/registro-proyecto/ui/RegistroProyectoForm.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { EstadoProyecto } from '@entities/proyecto-tesis/model/types';
import { createProyecto, proyectoSchema, type ProyectoFormData } from '../api/createProyecto';

const ESTADOS: EstadoProyecto[] = ['En Progreso', 'Completado', 'Suspendido'];

interface Props {
  onSuccess?: () => void;
}

export function RegistroProyectoForm({ onSuccess }: Props) {
  const [cargando, setCargando] = useState(false);

  // Inicializamos React Hook Form conectado a Zod
  const { control, handleSubmit, watch, setValue, reset } = useForm<ProyectoFormData>({
    resolver: zodResolver(proyectoSchema),
    defaultValues: {
      titulo: '', descripcion: '', autores: '', tutor_docente: '',
      tecnologias_utilizadas: '', fecha_inicio: '', fecha_fin: '',
      repositorio_github: '', estado: 'En Progreso',
    },
    mode: 'onChange', // Valida en tiempo real mientras el usuario escribe
  });

  const estadoActual = watch('estado');

  const onSubmit = async (data: ProyectoFormData) => {
    try {
      setCargando(true);
      await createProyecto(data as any);
      Alert.alert('¡Éxito!', 'Proyecto de tesis registrado correctamente.', [
        { text: 'OK', onPress: () => { reset(); onSuccess?.(); } }
      ]);
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el proyecto. Verifica tu conexión.');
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

  // Componente para manejar el DatePicker nativo con React Hook Form
  const CampoFechaRHF = ({ name, label }: { name: keyof ProyectoFormData, label: string }) => {
    const [show, setShow] = useState(false);

    return (
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value }, fieldState: { error } }) => {
          // Convertimos el string a Date para el calendario (o usamos la fecha actual por defecto)
          const dateObj = value ? new Date(`${value}T12:00:00`) : new Date();

          const onDateChange = (event: any, selectedDate?: Date) => {
            setShow(Platform.OS === 'ios'); // En iOS se queda abierto hasta que el usuario lo cierra
            if (event.type === 'set' && selectedDate) {
              const formatted = selectedDate.toISOString().split('T')[0];
              onChange(formatted); // Guardamos con formato YYYY-MM-DD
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
                <DateTimePicker
                  value={dateObj}
                  mode="date"
                  display="default"
                  onChange={onDateChange}
                />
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
      <Text style={styles.titulo}>Nuevo Proyecto de Tesis</Text>
      <Text style={styles.subtitulo}>ESFOT — Tecnología Superior en Desarrollo de Software</Text>

      <CampoRHF name="titulo" label="Título del Proyecto *" placeholder="Ej: Sistema de gestión..." />
      <CampoRHF name="descripcion" label="Descripción" placeholder="Describe brevemente..." multiline />
      <CampoRHF name="autores" label="Autores * (separa con comas)" placeholder="Ej: Ana Torres, Luis Pérez" />
      <CampoRHF name="tutor_docente" label="Tutor Docente *" placeholder="Ej: Ing. Juan Carlos Gonzalez Msc." />
      <CampoRHF name="tecnologias_utilizadas" label="Tecnologías Utilizadas *" placeholder="Ej: React Native, Node.js, PostgreSQL" />
      
      {/* Selector de Fechas */}
      <CampoFechaRHF name="fecha_inicio" label="Fecha de Inicio *" />
      <CampoFechaRHF name="fecha_fin" label="Fecha de Fin" />

      <CampoRHF name="repositorio_github" label="Repositorio GitHub" placeholder="https://github.com/usuario/repositorio" keyboardType="url" />

      {/* Selector de Estado */}
      <View style={styles.campoContenedor}>
        <Text style={styles.etiqueta}>Estado del Proyecto</Text>
        <View style={styles.estadoContenedor}>
          {ESTADOS.map(est => (
            <TouchableOpacity
              key={est}
              style={[styles.estadoBoton, estadoActual === est && styles.estadoBotonActivo]}
              onPress={() => setValue('estado', est)} // Actualiza el estado en RHF programáticamente
            >
              <Text style={[styles.estadoTexto, estadoActual === est && styles.estadoTextoActivo]}>{est}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.botonGuardar, cargando && styles.botonDeshabilitado]}
        onPress={handleSubmit(onSubmit)} // handleSubmit bloquea la ejecución si hay errores
        disabled={cargando}
      >
        {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>Registrar Proyecto</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

// ── ESTILOS ──────────────────────────────────────────────────
const AZUL = '#1A3A5C';
const AZUL_CLARO = '#2E6DA4';

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { padding: 20, paddingBottom: 40 },
  titulo: { fontSize: 22, fontWeight: '700', color: AZUL, marginBottom: 4 },
  subtitulo: { fontSize: 13, color: '#666', marginBottom: 24 },
  campoContenedor: { marginBottom: 16 },
  etiqueta: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DDE2E8',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontSize: 15,
    color: '#1A1A1A',
  },
  inputMultiline: { height: 80, textAlignVertical: 'top', paddingTop: 10 },
  inputError: { borderColor: '#E74C3C', borderWidth: 1.5 },
  textoError: { color: '#E74C3C', fontSize: 12, marginTop: 4 },
  estadoContenedor: { flexDirection: 'row', gap: 10 },
  estadoBoton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDE2E8',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  estadoBotonActivo: { backgroundColor: AZUL_CLARO, borderColor: AZUL_CLARO },
  estadoTexto: { fontSize: 13, color: '#555' },
  estadoTextoActivo: { color: '#fff', fontWeight: '700' },
  botonGuardar: {
    backgroundColor: AZUL,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
});