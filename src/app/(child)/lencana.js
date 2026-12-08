import ProgressView from '../../components/ProgressView';
import { Mascot } from '../../components/illustrations';
import { HeroHeader } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

export default function ChildBadgesScreen() {
  const { session } = useAuth();
  if (!session?.player) return null;

  const header = (
    <HeroHeader
      tone="reward"
      eyebrow="Pencapaian"
      title="Lencanaku"
      subtitle="Kumpulkan poin, selesaikan misi, buka semua lencana!"
      art={<Mascot size={104} mood="party" />}
      overlap
    />
  );

  return <ProgressView playerId={session.player.id} canCheckMission={false} header={header} edges={['top']} audience="child" />;
}
