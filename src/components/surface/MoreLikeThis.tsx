import { useEffect, useState } from 'react';
import { fetchGatherings } from '../../services/surfaceService';
import { pickMoreLikeThis } from '../../lib/moreLikeThis';
import { Gathering } from '../../types/surface';
import { GatheringCard } from './GatheringCard';

/** "If you liked this": up to three upcoming gatherings under an event page. Rules in lib/moreLikeThis.ts. Shows nothing when nothing matches. */
export function MoreLikeThis({ gathering }: { gathering: Gathering }) {
  const [picks, setPicks] = useState<Gathering[]>([]);

  useEffect(() => {
    let live = true;
    fetchGatherings().then(({ data }) => {
      if (live && data) setPicks(pickMoreLikeThis(gathering, data));
    });
    return () => {
      live = false;
    };
  }, [gathering]);

  if (picks.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="font-meta text-xs uppercase tracking-wide text-events mb-3">If you liked this</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {picks.map((g) => (
          <GatheringCard key={g.id} gathering={g} compact />
        ))}
      </div>
    </section>
  );
}
