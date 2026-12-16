
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

const StatCard = ({
  title,
  value = 0,
  icon: Icon,
  description,
  trend,
  color = 'gold',
}) => {
  const colorStyles = {
    gold: 'bg-[#f5eee5] text-[#a37547]',
    burgundy: 'bg-[#f5e9ed] text-[#471d2c]',
    green: 'bg-green-50 text-green-700',
    blue: 'bg-blue-50 text-blue-700',
  };

  const iconStyle = colorStyles[color] || colorStyles.gold;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>

          <h3 className="mt-3 text-3xl font-semibold tracking-tight text-[#471d2c]">
            {value}
          </h3>
        </div>

        {Icon && (
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconStyle}`}>
            <Icon size={23} />
          </div>
        )}
      </div>

      {(description || trend !== undefined) && (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
          {trend !== undefined && (
            <span className="flex items-center gap-1 font-semibold text-green-700">
              {trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              {Math.abs(trend)}%
            </span>
          )}

          {description && <span className="text-gray-400">{description}</span>}
        </div>
      )}
    </div>
  );
};

export default StatCard;
