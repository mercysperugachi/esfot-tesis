// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image, TouchableOpacity, Alert } from 'react-native';
import { authApi } from '@features/auth/api/authApi';

export default function TabLayout() {
  
  const manejarCierreSesion = () => {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que quieres salir del Portal PIC?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Salir", 
          style: "destructive", 
          onPress: async () => {
            try {
              await authApi.signOut();
              // No necesitas redireccionar manualmente, _layout.tsx lo hará por ti
            } catch (error) {
              Alert.alert("Error", "No se pudo cerrar la sesión");
            }
          } 
        }
      ]
    );
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#D41E26',
        headerStyle: { backgroundColor: '#1A3A5C', height: 100 },
        headerTintColor: '#fff',
        // Agregamos el botón de salida a la derecha de la cabecera
        headerLeft: () => (
          <TouchableOpacity onPress={manejarCierreSesion} style={{ marginLeft: 16 }}>
            <Ionicons name="log-out-outline" size={24} color="#fff" />
          </TouchableOpacity>
        ),
        // Tu logo actual se mantiene a la derecha
        headerRight: () => (
          <Image 
            source={require('../../assets/images/esfot-logo.png')} 
            style={{ width: 80, height: 40, marginRight: 16 }} 
            resizeMode="contain"
          />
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
  )
}