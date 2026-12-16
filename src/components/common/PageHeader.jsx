
import { ChevronRight } from 'lucide-react';

const PageHeader = ({ title, description, action, breadcrumb = [] }) => {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        {breadcrumb.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-400">
            {breadcrumb.map((item, index) => (
              <span key={`${item}-${index}`} className="flex items-center gap-2">
                {item}
                {index !== breadcrumb.length - 1 && (
                  <ChevronRight size={13} />
                )}
              </span>
            ))}
          </div>
        )}

        <h1 className="text-3xl font-serif font-semibold text-[#471d2c]">
          {title}
        </h1>

        {description && (
          <p className="mt-2 text-sm text-gray-500">{description}</p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export default PageHeader;
