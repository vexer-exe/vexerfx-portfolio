'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import type {
  ButtonHTMLAttributes,
  ComponentType,
  HTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
} from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type NotchPosition = 'top' | 'bottom';

export interface NotchItemData {
  id: string;
  label: string;
  icon?: LucideIcon | ComponentType<{ className?: string }>;
  badge?: string;
  disabled?: boolean;
}

export interface NotchWingProps {
  position?: NotchPosition;
  className?: string;
}

export function NotchLeftWing({ position = 'top', className }: NotchWingProps) {
  const isBottom = position === 'bottom';

  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
      className={cn(
        'pointer-events-none absolute right-full size-2.5 md:size-4 overflow-visible select-none text-[var(--fs-ink)] transition-colors duration-200',
        isBottom ? 'bottom-0' : 'top-0',
        className
      )}
    >
      <path
        d={
          isBottom
            ? 'M 0 20 C 11.046 20 20 11.046 20 0 H 21 V 21 H 0 Z'
            : 'M 0 0 C 11.046 0 20 8.954 20 20 H 21 V -1 H 0 Z'
        }
        fill="currentColor"
      />
    </svg>
  );
}

export function NotchRightWing({ position = 'top', className }: NotchWingProps) {
  const isBottom = position === 'bottom';

  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
      className={cn(
        'pointer-events-none absolute left-full size-2.5 md:size-4 overflow-visible select-none text-[var(--fs-ink)] transition-colors duration-200',
        isBottom ? 'bottom-0' : 'top-0',
        className
      )}
    >
      <path
        d={
          isBottom
            ? 'M 20 20 C 8.954 20 0 11.046 0 0 H -1 V 21 H 20 Z'
            : 'M 20 0 C 8.954 0 0 8.954 0 20 H -1 V -1 H 20 Z'
        }
        fill="currentColor"
      />
    </svg>
  );
}

export function NotchCornerLeftWing({ position = 'top', className }: NotchWingProps) {
  const isBottom = position === 'bottom';

  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
      className={cn(
        'pointer-events-none absolute left-0 size-2.5 md:size-4 overflow-visible select-none text-[var(--fs-ink)] transition-colors duration-200',
        isBottom ? 'bottom-full' : 'top-full',
        className
      )}
    >
      <path
        d={
          isBottom
            ? 'M 0 20 H 20 C 8.954 20 0 11.046 0 0 V 20 Z'
            : 'M 0 0 H 20 C 8.954 0 0 8.954 0 20 V 0 Z'
        }
        fill="currentColor"
      />
    </svg>
  );
}

export function NotchCornerRightWing({ position = 'top', className }: NotchWingProps) {
  const isBottom = position === 'bottom';

  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      shapeRendering="geometricPrecision"
      className={cn(
        'pointer-events-none absolute right-0 size-2.5 md:size-4 overflow-visible select-none text-[var(--fs-ink)] transition-colors duration-200',
        isBottom ? 'bottom-full' : 'top-full',
        className
      )}
    >
      <path
        d={
          isBottom
            ? 'M 20 20 H 0 C 11.046 20 20 11.046 20 0 V 20 Z'
            : 'M 20 0 H 0 C 11.046 0 20 8.954 20 20 V 0 Z'
        }
        fill="currentColor"
      />
    </svg>
  );
}

export interface NotchItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect'> {
  id: string;
  label: string;
  isActive: boolean;
  icon?: LucideIcon | ComponentType<{ className?: string }>;
  badge?: string;
  disabled?: boolean;
  onSelect: (id: string) => void;
}

export const NotchItem = forwardRef<HTMLButtonElement, NotchItemProps>(
  (
    {
      id,
      label,
      isActive,
      icon: Icon,
      badge,
      disabled,
      className,
      onClick,
      onSelect,
      ...props
    },
    ref
  ) => {
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onSelect(id);
      onClick?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!disabled) onSelect(id);
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        aria-selected={isActive}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          'relative flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-colors outline-none select-none',
          'focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-1',
          isActive
            ? 'font-semibold text-[var(--fs-ink)]'
            : 'text-white/70 hover:text-white',
          disabled && 'cursor-not-allowed pointer-events-none opacity-40',
          className
        )}
        {...props}
      >
        {isActive && (
          <motion.span
            layoutId="notch-active-pill"
            className="absolute inset-0 rounded-full bg-white shadow-[0_6px_14px_-4px_rgba(10,26,61,0.28),inset_0_2px_4px_rgba(255,255,255,1),inset_0_-3px_6px_rgba(54,100,174,0.18)]"
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 32,
            }}
          />
        )}

        <span className="relative z-10 flex items-center gap-2">
          {Icon && (
            <Icon
              className={cn(
                'size-4 shrink-0 transition-colors',
                isActive ? 'text-[var(--fs-ink)]' : 'text-white/70'
              )}
            />
          )}

          <span className="leading-none">{label}</span>

          {badge && (
            <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold tracking-tight uppercase text-white">
              {badge}
            </span>
          )}
        </span>
      </button>
    );
  }
);

NotchItem.displayName = 'NotchItem';

interface NotchDropdownItemProps {
  item: NotchItemData;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function NotchDropdownItem({ item, isSelected, onSelect }: NotchDropdownItemProps) {
  const Icon = item.icon;

  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      disabled={item.disabled}
      onClick={() => onSelect(item.id)}
      className={cn(
        'flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm outline-none transition-colors select-none',
        'focus-visible:ring-2 focus-visible:ring-white/40',
        isSelected
          ? 'bg-white font-semibold text-[var(--fs-ink)]'
          : 'text-white/80 hover:bg-white/10 hover:text-white',
        item.disabled && 'cursor-not-allowed pointer-events-none opacity-40'
      )}
    >
      <div className="flex items-center gap-2.5">
        {Icon && (
          <Icon
            className={cn(
              'size-4 shrink-0',
              isSelected ? 'text-[var(--fs-ink)]' : 'text-white/70'
            )}
          />
        )}
        <span>{item.label}</span>
      </div>

      {isSelected && <Check className="size-3.5 text-[var(--fs-ink)]" />}
    </button>
  );
}

export interface NotchNavProps extends HTMLAttributes<HTMLDivElement> {
  items: NotchItemData[];
  activeId?: string;
  defaultActiveId?: string;
  position?: NotchPosition;
  logo?: ReactNode;
  rightContent?: ReactNode;
  showLogo?: boolean;
  showRightContent?: boolean;
  ready?: boolean;
  onActiveChange?: (id: string) => void;
}

/**
 * Floating Adaptive Notch Navigation Bar for the site header.
 * Features desktop 3-notch layout (logo, spring-animated tabs, action) and
 * a compact mobile/tablet notch island with an expandable drawer.
 */
export function NotchNav({
  items,
  activeId: controlledActiveId,
  defaultActiveId,
  position = 'top',
  logo,
  rightContent,
  showLogo = true,
  showRightContent = true,
  ready = true,
  onActiveChange,
  className,
  ...props
}: NotchNavProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const layoutGroupId = useId();
  const [internalActiveId, setInternalActiveId] = useState<string>(
    defaultActiveId || items[0]?.id || ''
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  const isBottom = position === 'bottom';
  const activeId = controlledActiveId !== undefined ? controlledActiveId : internalActiveId;

  const activeIndex = useMemo(() => {
    const index = items.findIndex((item) => item.id === activeId);
    return index >= 0 ? index : 0;
  }, [items, activeId]);

  const activeItem = items[activeIndex] || items[0];

  const handleSelect = useCallback(
    (id: string) => {
      if (controlledActiveId === undefined) {
        setInternalActiveId(id);
      }
      setIsDropdownOpen(false);
      onActiveChange?.(id);
    },
    [controlledActiveId, onActiveChange]
  );

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -28, scale: 0.92 }}
      animate={ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -28, scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      className={cn(
        'fixed left-0 right-0 z-[500] pointer-events-none',
        isBottom ? 'bottom-0' : 'top-0',
        className
      )}
      {...(props as Record<string, unknown>)}
    >
      {/* Mobile backdrop when drawer is open */}
      <div
        aria-hidden="true"
        onClick={() => setIsDropdownOpen(false)}
        className={cn(
          'fixed inset-0 z-40 transition-opacity duration-200 ease-out xl:hidden',
          isDropdownOpen
            ? 'pointer-events-auto bg-black/25 backdrop-blur-[3px] opacity-100'
            : 'pointer-events-none opacity-0'
        )}
      />

      {/* 1. Desktop Left Logo Notch */}
      {showLogo && logo && (
        <aside
          aria-label="Brand logo notch"
          className={cn(
            'pointer-events-auto hidden xl:flex fixed left-0 z-50 h-11 px-5 items-center select-none transition-colors duration-200 bg-[var(--fs-ink)] text-white shadow-[0_12px_26px_-12px_rgba(10,26,61,0.42)]',
            isBottom ? 'bottom-0 rounded-tr-[24px]' : 'top-0 rounded-br-[24px]'
          )}
        >
          <div className="flex items-center text-white">{logo}</div>
          <NotchRightWing position={position} />
          <NotchCornerLeftWing position={position} />
        </aside>
      )}

      {/* 2. Desktop Center Menu Notch */}
      <header
        role="tablist"
        aria-orientation="horizontal"
        className={cn(
          'pointer-events-auto hidden xl:flex fixed left-1/2 -translate-x-1/2 z-50 h-12 px-3 items-center bg-[var(--fs-ink)] text-white select-none transition-colors duration-200 shadow-[0_12px_26px_-12px_rgba(10,26,61,0.42)]',
          isBottom ? 'bottom-0 rounded-t-[24px]' : 'top-0 rounded-b-[24px]'
        )}
      >
        <NotchLeftWing position={position} />
        <NotchRightWing position={position} />

        <LayoutGroup id={layoutGroupId}>
          <div className="flex items-center gap-1">
            {items.map((item) => (
              <NotchItem
                key={item.id}
                id={item.id}
                label={item.label}
                icon={item.icon}
                badge={item.badge}
                disabled={item.disabled}
                isActive={item.id === activeId}
                onSelect={handleSelect}
              />
            ))}
          </div>
        </LayoutGroup>
      </header>

      {/* 3. Desktop Right Action Notch */}
      {showRightContent && rightContent && (
        <aside
          aria-label="User actions notch"
          className={cn(
            'pointer-events-auto hidden xl:flex fixed right-0 z-50 h-11 px-5 items-center select-none transition-colors duration-200 bg-[var(--fs-ink)] text-white shadow-[0_12px_26px_-12px_rgba(10,26,61,0.42)]',
            isBottom ? 'bottom-0 rounded-tl-[24px]' : 'top-0 rounded-bl-[24px]'
          )}
        >
          <NotchLeftWing position={position} />
          <NotchCornerRightWing position={position} />
          <div className="flex items-center text-white">{rightContent}</div>
        </aside>
      )}

      {/* Mobile & Tablet (< 1280px): Compact Notch Island */}
      <div
        ref={containerRef}
        className={cn(
          'pointer-events-auto xl:hidden fixed z-50 flex flex-col bg-[var(--fs-ink)] text-white select-none transition-colors duration-200 shadow-[0_12px_26px_-12px_rgba(10,26,61,0.42)]',
          'w-[calc(100vw-44px)] max-w-md left-1/2 -translate-x-1/2 px-4',
          isBottom ? 'bottom-0 rounded-t-[24px]' : 'top-0 rounded-b-[24px]'
        )}
      >
        <NotchLeftWing position={position} />
        <NotchRightWing position={position} />

        <div className="flex h-12 items-center justify-between gap-2">
          {showLogo && logo && (
            <div className="flex shrink-0 items-center text-white">{logo}</div>
          )}

          <button
            type="button"
            aria-expanded={isDropdownOpen}
            aria-haspopup="listbox"
            aria-label="Toggle navigation menu"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 text-xs sm:text-sm font-semibold text-white outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/40"
          >
            {activeItem?.icon && (
              <activeItem.icon className="size-3.5 sm:size-4 shrink-0 text-white/75" />
            )}
            <span className="leading-none">{activeItem?.label}</span>
            {isBottom ? (
              <ChevronUp
                className={cn(
                  'size-3.5 text-white/75 transition-transform duration-200',
                  isDropdownOpen && 'rotate-180'
                )}
              />
            ) : (
              <ChevronDown
                className={cn(
                  'size-3.5 text-white/75 transition-transform duration-200',
                  isDropdownOpen && 'rotate-180'
                )}
              />
            )}
          </button>

          {showRightContent && rightContent && (
            <div className="flex shrink-0 items-center justify-end text-white">{rightContent}</div>
          )}
        </div>

        <div
          role="listbox"
          aria-label="Navigation options"
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-200 ease-out w-full',
            isDropdownOpen
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          )}
        >
          <div className="overflow-hidden">
            <div
              className={cn(
                'flex w-full flex-col gap-1 px-0.5',
                isBottom ? 'pb-3 pt-1.5' : 'pt-1.5 pb-3'
              )}
            >
              {items.map((item) => (
                <NotchDropdownItem
                  key={item.id}
                  item={item}
                  isSelected={item.id === activeId}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
