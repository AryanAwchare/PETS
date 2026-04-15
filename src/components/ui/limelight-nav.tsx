import React, { useState, useRef, useLayoutEffect, cloneElement } from 'react';

export type NavItem = {
  id: string;
  icon: React.ReactElement;
  label?: string;
  onClick?: () => void;
};

type LimelightNavProps = {
  items: NavItem[];
  activeIndex?: number;
  onTabChange?: (index: number) => void;
  className?: string;
  limelightClassName?: string;
  iconContainerClassName?: string;
  iconClassName?: string;
};

/**
 * An adaptive-width navigation bar with a "limelight" effect that highlights the active item.
 */
export const LimelightNav = ({
  items,
  activeIndex: externalIndex = 0,
  onTabChange,
  className = '',
  limelightClassName = '',
  iconContainerClassName = '',
  iconClassName = '',
}: LimelightNavProps) => {
  const [internalIndex, setInternalIndex] = useState(externalIndex);
  const [isReady, setIsReady] = useState(false);
  const navItemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const limelightRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    setInternalIndex(externalIndex);
  }, [externalIndex]);

  useLayoutEffect(() => {
    if (items.length === 0) return;

    const limelight = limelightRef.current;
    const activeItem = navItemRefs.current[internalIndex];
    
    if (limelight && activeItem) {
      const newLeft = activeItem.offsetLeft + activeItem.offsetWidth / 2 - limelight.offsetWidth / 2;
      limelight.style.left = `${newLeft}px`;

      if (!isReady) {
        setTimeout(() => setIsReady(true), 50);
      }
    }
  }, [internalIndex, isReady, items]);

  if (items.length === 0) {
    return null; 
  }

  const handleItemClick = (index: number, itemOnClick?: () => void) => {
    setInternalIndex(index);
    onTabChange?.(index);
    itemOnClick?.();
  };

  return (
    <nav className={`relative inline-flex items-center h-16 rounded-2xl bg-[#E4E3E0]/80 dark:bg-[#121214]/80 backdrop-blur-xl border border-[#141414]/10 dark:border-white/10 shadow-lg px-2 ${className}`}>
      {items.map(({ id, icon, label, onClick }, index) => (
          <a
            key={id}
            ref={el => { if (el) navItemRefs.current[index] = el; }}
            className={`relative z-20 flex h-full cursor-pointer items-center justify-center p-4 transition-all active:scale-90 ${iconContainerClassName}`}
            onClick={() => handleItemClick(index, onClick)}
            aria-label={label}
            title={label}
          >
            {cloneElement(icon as React.ReactElement<any>, {
              className: `w-6 h-6 transition-all duration-300 ease-out hover:scale-110 ${
                internalIndex === index 
                  ? 'opacity-100 text-emerald-500 dark:text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]' 
                  : 'opacity-40 text-[#141414] dark:text-white hover:opacity-100'
              } ${(icon.props as any).className || ''} ${iconClassName || ''}`,
            })}
          </a>
      ))}

      <div 
        ref={limelightRef}
        className={`absolute top-0 z-10 w-12 h-[3px] rounded-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)] ${
          isReady ? 'transition-all duration-300 ease-out' : ''
        } ${limelightClassName}`}
        style={{ left: '-999px' }}
      >
        {/* Glow falloff shape */}
        <div className="absolute left-[-50%] top-[3px] w-[200%] h-14 [clip-path:polygon(20%_100%,40%_0,60%_0,80%_100%)] bg-gradient-to-b from-emerald-500/30 to-transparent pointer-events-none" />
      </div>
    </nav>
  );
};
