import { BarChart3, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

const StatCard = ({ label, value, colorClass, bgClass, Icon }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className={`text-3xl font-bold mt-1 ${colorClass}`}>{value}</p>
      </div>
      {Icon && (
        <div className={`w-12 h-12 ${bgClass} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${colorClass}`} />
        </div>
      )}
    </div>
  </div>
);

const StatsGrid = ({ stats }) => {
  const cards = [
    { label: 'Total Tasks',    value: stats.total,     colorClass: 'text-slate-800', bgClass: 'bg-blue-100',   Icon: BarChart3     },
    { label: 'Completed',      value: stats.completed, colorClass: 'text-green-600', bgClass: 'bg-green-100',  Icon: CheckCircle2  },
    { label: 'Pending',        value: stats.pending,   colorClass: 'text-yellow-600',bgClass: 'bg-yellow-100', Icon: Clock         },
    { label: 'High Priority',  value: stats.high,      colorClass: 'text-red-600',   bgClass: 'bg-red-100',    Icon: AlertCircle   },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
};

export default StatsGrid;