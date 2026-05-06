import { Stack, useRouter, useSegments, useRootNavigationState } from "expo-router";
import { useEffect, useState } from "react";
import { supabase } from "@shared/api/supabase";
import { Session } from "@supabase/supabase-js";

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  // Estado para saber si Supabase ya terminó de verificar si hay sesión guardada
  const [inicializado, setInicializado] = useState(false); 
  
  const segments = useSegments();
  const router = useRouter();
  // Este hook nos dice si la estructura base de navegación ya se dibujó
  const navigationState = useRootNavigationState(); 

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setInicializado(true); // Ya revisamos la sesión inicial
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  useEffect(() => {
    // Si el enrutador no está listo o Supabase no ha inicializado, no hacemos nada todavía.
    if (!navigationState?.key || !inicializado) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!session && !inAuthGroup) {
      // Redirigir al login si no hay sesión
      router.replace('/(auth)/login');
    } else if (session && inAuthGroup) {
      // Ir a la app principal si ya está logueado
      router.replace('/(tabs)');
    }
  }, [session, segments, navigationState?.key, inicializado]);

  // Mientras no esté inicializado, puedes retornar null para no mostrar pantallas a medias
  if (!inicializado) return null;

  return (
    <Stack>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}