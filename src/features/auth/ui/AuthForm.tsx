import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Platform } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authSchema, type AuthFormData } from '../api/authSchema';
import { authApi } from '../api/authApi'; // El archivo que creamos en el paso anterior
import { useRouter } from 'expo-router';

export function AuthForm() {
  const [esRegistro, setEsRegistro] = useState(false);
  const [cargando, setCargando] = useState(false);
  const router = useRouter();

  const { control, handleSubmit, reset } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onChange',
  });

  const onSubmit = async (data: AuthFormData) => {
    setCargando(true);
    try {
      if (esRegistro) {
        await authApi.signUp(data.email, data.password);
        Alert.alert('¡Registro Exitoso!', 'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.');
        setEsRegistro(false);
        reset();
      } else {
        await authApi.signIn(data.email, data.password);
        // El useEffect de app/_layout.tsx detectará la sesión JWT automáticamente y redirigirá
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Ocurrió un problema con la autenticación.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>{esRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}</Text>
      <Text style={styles.subtitulo}>Portal PIC — ESFOT</Text>

      <View style={styles.campoContenedor}>
        <Text style={styles.etiqueta}>Correo Institucional</Text>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <>
              <TextInput
                style={[styles.input, error && styles.inputError]}
                placeholder="usuario@epn.edu.ec"
                placeholderTextColor="#999"
                value={value}
                onChangeText={onChange}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {error && <Text style={styles.textoError}>{error.message}</Text>}
            </>
          )}
        />
      </View>

      <View style={styles.campoContenedor}>
        <Text style={styles.etiqueta}>Contraseña</Text>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <>
              <TextInput
                style={[styles.input, error && styles.inputError]}
                placeholder="********"
                placeholderTextColor="#999"
                value={value}
                onChangeText={onChange}
                secureTextEntry
                autoCapitalize="none"
              />
              {error && <Text style={styles.textoError}>{error.message}</Text>}
            </>
          )}
        />
      </View>

      <TouchableOpacity
        style={[styles.botonPrincipal, cargando && styles.botonDeshabilitado]}
        onPress={handleSubmit(onSubmit)}
        disabled={cargando}
      >
        {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>{esRegistro ? 'Registrarse' : 'Ingresar'}</Text>}
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.botonSecundario} 
        onPress={() => {
          setEsRegistro(!esRegistro);
          reset();
        }}
        disabled={cargando}
      >
        <Text style={styles.textoSecundario}>
          {esRegistro ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate aquí'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ── ESTILOS (Manteniendo tu paleta institucional) ──
const AZUL = '#1A3A5C';

const styles = StyleSheet.create({
  contenedor: { padding: 24, backgroundColor: '#fff', borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  titulo: { fontSize: 24, fontWeight: 'bold', color: AZUL, marginBottom: 4, textAlign: 'center' },
  subtitulo: { fontSize: 14, color: '#666', marginBottom: 24, textAlign: 'center' },
  campoContenedor: { marginBottom: 16 },
  etiqueta: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 },
  input: { backgroundColor: '#F5F7FA', borderWidth: 1, borderColor: '#DDE2E8', borderRadius: 8, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 12 : 10, fontSize: 15, color: '#1A1A1A' },
  inputError: { borderColor: '#D41E26', borderWidth: 1.5 },
  textoError: { color: '#D41E26', fontSize: 12, marginTop: 4 },
  botonPrincipal: { backgroundColor: AZUL, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  botonSecundario: { marginTop: 16, alignItems: 'center' },
  textoSecundario: { color: AZUL, fontSize: 14, fontWeight: '600' }
});