import { EVENT_REGIONS, type KalkuloEvent } from '@/lib/event-types';

const BADGE = 'rounded-full px-2.5 py-1 text-xs font-semibold';

export function EventBadges({ event: e }: { event: KalkuloEvent }) {
  return (
    <div className="flex flex-wrap gap-2">
      {e.featured && <span className={`${BADGE} bg-navy text-white`}>Événement Sponsorisé</span>}
      {e.example && <span className={`${BADGE} bg-amber-100 text-amber-900`}>Exemple</span>}
      <span className={`${BADGE} bg-slate-100 text-slate-700`}>{EVENT_REGIONS[e.region]}</span>
      <span className={`${BADGE} ${e.priceType === 'Gratuit' ? 'bg-action-soft text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{e.priceType}</span>
    </div>
  );
}
