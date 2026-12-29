'use client';

interface TabItem {
  id: string;
  label: string;
  href?: string;
  disabled?: boolean;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  className?: string;
  onChange?: (id: string) => void;
}

export function Tabs({
  items,
  activeId,
  className,
  onChange,
  ...rest
}: TabsProps & Record<string, unknown>) {
  return (
    <div className={`tabs ${className ?? ''}`.trim()} {...(rest as Record<string, unknown>)}>
      {items.map((item) => {
        const active = item.id === activeId;
        const handleClick = () => {
          if (item.disabled || active) return;
          onChange?.(item.id);
        };
        if (item.href) {
          return (
            <a
              key={item.id}
              href={item.href}
              className={`tab ${active ? 'active' : ''} ${item.disabled ? 'tab-disabled' : ''}`}
              aria-current={active ? 'page' : undefined}
              tabIndex={item.disabled ? -1 : 0}
              onClick={(e) => {
                if (item.disabled || active) e.preventDefault();
                else handleClick();
              }}
            >
              {item.label}
            </a>
          );
        }
        return (
          <button
            key={item.id}
            type="button"
            className={`tab ${active ? 'active' : ''} ${item.disabled ? 'tab-disabled' : ''}`}
            aria-pressed={active}
            disabled={item.disabled}
            onClick={handleClick}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
