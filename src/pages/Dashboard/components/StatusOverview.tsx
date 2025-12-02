import React from 'react';
import { getItemCounts, useItems, useSettings } from '../../../store/useAppStore';

const StatusOverview: React.FC = () => {
  const items = useItems();
  const settings = useSettings();
  const counts = getItemCounts(items, settings);

  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      <div className="rounded-3xl bg-green-100 p-4 text-center border-2 border-green-200 shadow-sm flex flex-col items-center justify-center aspect-square sm:aspect-auto sm:h-32">
        <div className="text-3xl font-bold text-green-700 mb-1">{counts.fresh}</div>
        <div className="text-xs font-bold text-green-800 uppercase tracking-wider">Fresh</div>
      </div>
      <div className="rounded-3xl bg-pop-yellow/20 p-4 text-center border-2 border-pop-yellow/40 shadow-sm flex flex-col items-center justify-center aspect-square sm:aspect-auto sm:h-32">
        <div className="text-3xl font-bold text-amber-700 mb-1">{counts.expiring}</div>
        <div className="text-xs font-bold text-amber-800 uppercase tracking-wider">Soon</div>
      </div>
      <div className="rounded-3xl bg-accent/20 p-4 text-center border-2 border-accent/40 shadow-sm flex flex-col items-center justify-center aspect-square sm:aspect-auto sm:h-32">
        <div className="text-3xl font-bold text-rose-700 mb-1">{counts.expired}</div>
        <div className="text-xs font-bold text-rose-800 uppercase tracking-wider">Expired</div>
      </div>
    </div>
  );
};

export default StatusOverview;
