import PetView from '../../components/PetView';
import { useAuth } from '../../context/AuthContext';

// Tab Jeru: ruang peliharaan Jeru untuk anak.
export default function ChildJeruScreen() {
  const { session } = useAuth();
  if (!session?.player) return null;
  return <PetView playerId={session.player.id} token={session.token} bottomInset={8} />;
}
