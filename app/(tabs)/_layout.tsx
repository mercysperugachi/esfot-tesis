// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image, View, Text } from 'react-native';

const LogoEsfot = require('../../assets/images/esfot-logo.png'); 

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#D41E26', // El color activo ahora es el rojo EPN
        tabBarInactiveTintColor: '#888',
        headerStyle: { 
          backgroundColor: '#1A3A5C', // Azul institucional
          height: 100, // Le damos un poco más de aire a la cabecera
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        // Aquí personalizamos la cabecera para que parezca una app institucional
        headerRight: () => (
          <Image source={LogoEsfot} style={{ width: 100, height: 50, marginRight: 16 }} />
        )
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Gestor de Tesis', // Título más profesional
          tabBarLabel: 'Proyectos',
          tabBarIcon: ({ color, size }) =>
            <Ionicons name="list" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="registro"
        options={{
          title: 'Nuevo Proyecto',
          tabBarLabel: 'Registrar',
          tabBarIcon: ({ color, size }) =>
            <Ionicons name="add-circle" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}