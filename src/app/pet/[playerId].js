import { Stack, router, useLocalSearchParams } from 'expo-router';
import PetView from '../../components/PetView';
import { useAuth } from '../../context/AuthContext';

// Ruang Jeru sebagai layar biasa (dibuka dari hasil kuis atau popup energi),
// dipakai orang tua maupun anak.
export default function PetScreen() {
  const { playerId } = useLocalSearchParams();
  const { session } = useAuth();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <PetView playerId={playerId} token={session?.token} onBack={() => router.back()} bottomInset={12} />
    </>
  );
}
