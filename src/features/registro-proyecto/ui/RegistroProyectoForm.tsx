// src/features/registro-proyecto/ui/RegistroProyectoForm.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import { createProyecto, proyectoSchema, type ProyectoFormData } from '../api/createProyecto';
import type { EstadoProyecto } from '@entities/proyecto-tesis/model/types';

// 1. IMPORTACIONES PARA ANIMACIÓN
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming 
} from 'react-native-reanimated';

const ESTADOS: EstadoProyecto[] = ['En Progreso', 'Completado', 'Suspendido'];

// 2. CREAMOS EL COMPONENTE ANIMADO
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

interface Props {
  onSuccess?: () => void;
}

export function RegistroProyectoForm({ onSuccess }: Props) {
  const [cargando, setCargando] = useState(false);
  const [pdfSeleccionado, setPdfSeleccionado] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

    // Actividad 2 estudiante. Valor para la escala del botón
  const escalaBoton = useSharedValue(1);
  const estiloBotonAnimado = useAnimatedStyle(() => ({
    transform: [{ scale: escalaBoton.value }]
  }));

  const { control, handleSubmit, watch, setValue, reset } = useForm<ProyectoFormData>({
    resolver: zodResolver(proyectoSchema),
    defaultValues: {
      titulo: '', descripcion: '', autores: '', tutor_docente: '',
      tecnologias_utilizadas: '', fecha_inicio: '', fecha_fin: '',
      repositorio_github: '', estado: 'En Progreso',
    },
    mode: 'onChange',
  });

  const estadoActual = watch('estado');

  const seleccionarDocumento = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets.length > 0) {
        setPdfSeleccionado(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar el archivo.');
    }
  };

  const onSubmit = async (data: ProyectoFormData) => {
    try {
      setCargando(true);
      let documentoUrlSubido = '';

      // SUBIDA A SUPABASE STORAGE
      if (pdfSeleccionado) {
        documentoUrlSubido = await proyectoApi.uploadPdf(pdfSeleccionado.uri, pdfSeleccionado.name);
      }

      const payloadFinal = {
        ...data,
        documento_url: documentoUrlSubido || undefined,
      };

      await createProyecto(payloadFinal as any);

      Alert.alert('¡Éxito!', 'Proyecto de tesis registrado correctamente.', [
        { 
          text: 'OK', 
          onPress: () => { 
            reset(); 
            setPdfSeleccionado(null); 
            onSuccess?.(); 
          } 
        }
      ]);
    } catch (error) {
      const err = error as Error;
      Alert.alert('Error de registro', err.message || 'No se pudo guardar el proyecto.');
    } finally {
      setCargando(false);
    }
  };

  // 3. COMPONENTE CON TRANSICIÓN DE BORDE ANIMADA[cite: 1]
  const CampoRHF = ({ name, label, placeholder, multiline = false, keyboardType = 'default' }: any) => {
    const enfocado = useSharedValue(0); // 0: normal, 1: enfocado[cite: 1]

    const estiloAnimado = useAnimatedStyle(() => {
      return {
        // Transición de color y grosor de borde[cite: 1]
        borderColor: withTiming(enfocado.value === 1 ? '#1A3A5C' : '#DDE2E8', { duration: 300 }),
        borderWidth: withTiming(enfocado.value === 1 ? 2.5 : 1, { duration: 300 }),
        backgroundColor: withTiming(enfocado.value === 1 ? '#FFFFFF' : '#F9FBFC', { duration: 300 }),
      };
    });


    return (
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <View style={styles.campoContenedor}>
            <Text style={styles.etiqueta}>{label}</Text>
            <AnimatedTextInput
              style={[
                styles.input, 
                multiline && styles.inputMultiline, 
                error && styles.inputError,
                estiloAnimado // <-- Aplicamos la animación[cite: 1]
              ]}
              placeholder={placeholder}
              placeholderTextColor="#999"
              value={value}
              onChangeText={onChange}
              multiline={multiline}
              numberOfLines={multiline ? 3 : 1}
              keyboardType={keyboardType}
              autoCapitalize={name === 'repositorio_github' ? 'none' : 'sentences'}
              onFocus={() => (enfocado.value = 1)} // Activa animación al enfocar[cite: 1]
              onBlur={() => (enfocado.value = 0)}   // Revierte animación al salir[cite: 1]
            />
            {error && <Text style={styles.textoError}>{error.message}</Text>}
          </View>
        )}
      />
    );
  };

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
                style={[styles.input, { borderColor: '#DDE2E8' }, error && styles.inputError, { justifyContent: 'center' }]} 
                onPress={() => setShow(true)}
              >
                <Text style={{ color: value ? '#1A1A1A' : '#999' }}>{value || 'Toca para seleccionar fecha...'}</Text>
              </TouchableOpacity>
              {show && <DateTimePicker value={dateObj} mode="date" display="default" onChange={onDateChange} />}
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
      
      <CampoFechaRHF name="fecha_inicio" label="Fecha de Inicio *" />
      <CampoFechaRHF name="fecha_fin" label="Fecha de Fin" />

      <CampoRHF name="repositorio_github" label="Repositorio GitHub" placeholder="https://github.com/..." keyboardType="url" />

      <View style={styles.campoContenedor}>
        <Text style={styles.etiqueta}>Documento de Tesis (PDF)</Text>
        <TouchableOpacity 
          style={[styles.input, { alignItems: 'center', backgroundColor: '#EBF5FB', borderColor: '#2E6DA4' }]} 
          onPress={seleccionarDocumento}
        >
          <Text style={{ color: '#2E6DA4', fontWeight: '600' }}>
            {pdfSeleccionado ? ` ${pdfSeleccionado.name}` : ' Seleccionar archivo PDF...'}
          </Text>
        </TouchableOpacity>
        {pdfSeleccionado && (
          <TouchableOpacity onPress={() => setPdfSeleccionado(null)} style={{ marginTop: 8 }}>
            <Text style={{ color: '#E74C3C', fontSize: 12, textAlign: 'right' }}>Quitar archivo</Text>
          </TouchableOpacity>
        )}
      </View>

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

      {/* 3. Convertimos el botón en un Pressable Animado */}
      <TouchableOpacity
        activeOpacity={1} // Desactivamos la opacidad nativa para usar nuestra escala
        onPressIn={() => (escalaBoton.value = withSpring(0.92))} // Se encoge al tocar
        onPressOut={() => (escalaBoton.value = withSpring(1))}    // Rebota al soltar
        onPress={handleSubmit(onSubmit)}
        disabled={cargando}
      >
        <Animated.View style={[
          styles.botonGuardar, 
          cargando && styles.botonDeshabilitado,
          estiloBotonAnimado // <-- Aplicamos la escala elástica
        ]}>
          {cargando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.botonTexto}>Registrar Proyecto</Text>
          )}
        </Animated.View>
      </TouchableOpacity>
    </ScrollView>
  );
}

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
    // SE ELIMINÓ borderColor AQUÍ PARA QUE REANIMATED TOME EL CONTROL[cite: 1]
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
    flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#DDE2E8',
    backgroundColor: '#fff', alignItems: 'center',
  },
  estadoBotonActivo: { backgroundColor: AZUL_CLARO, borderColor: AZUL_CLARO },
  estadoTexto: { fontSize: 13, color: '#555' },
  estadoTextoActivo: { color: '#fff', fontWeight: '700' },
  botonGuardar: {
    backgroundColor: AZUL, borderRadius: 10, paddingVertical: 16, alignItems: 'center', marginTop: 10,
  },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  
});