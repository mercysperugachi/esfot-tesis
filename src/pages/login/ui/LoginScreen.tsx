import React from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { AuthForm } from '@features/auth/ui/AuthForm';

export function LoginScreen() {
  return (
    <KeyboardAvoidingView 
      style={styles.fondo} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.contenedorFormulario}>
          <AuthForm />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  contenedorFormulario: { width: '100%', maxWidth: 400, alignSelf: 'center' }
});