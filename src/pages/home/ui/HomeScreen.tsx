// src/pages/home/ui/HomeScreen.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { ListaProyectos } from '@features/lista-proyectos/ui/ListaProyectos';

export function HomeScreen() {
  // Estado para guardar lo que el usuario escribe
  const [busqueda, setBusqueda] = useState('');

  return (
    <View style={styles.contenedor}>
      <Text style={styles.header}>Proyectos de Tesis — ESFOT</Text>
      
      {/* Barra de búsqueda */}
      <View style={styles.buscadorContainer}>
        <TextInput
          style={styles.inputBuscador}
          placeholder="Buscar por título..."
          placeholderTextColor="#888"
          value={busqueda}
          onChangeText={setBusqueda}
          clearButtonMode="while-editing" // Muestra una 'x' para borrar en iOS
        />
      </View>

      {/* Le pasamos la búsqueda a la feature */}
      <ListaProyectos searchQuery={busqueda} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: '#1A3A5C',
    padding: 16, 
    backgroundColor: '#fff' 
  },
  buscadorContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E6EE',
  },
  inputBuscador: {
    backgroundColor: '#F0F2F5',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1A1A1A',
  }
});