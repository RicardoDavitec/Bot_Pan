import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

type CrudTableWrapProps = {
  children: ReactNode;
  className?: string;
  id?: string;
};

export function CrudTableWrap({ children, className, id }: CrudTableWrapProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const syncingRef = useRef(false);
  const [mirrorWidth, setMirrorWidth] = useState(0);
  const [showMirror, setShowMirror] = useState(false);

  const syncScroll = useCallback((source: 'viewport' | 'mirror') => {
    const viewport = viewportRef.current;
    const mirror = mirrorRef.current;
    if (!viewport || !mirror || syncingRef.current) return;

    syncingRef.current = true;
    if (source === 'viewport') {
      mirror.scrollLeft = viewport.scrollLeft;
    } else {
      viewport.scrollLeft = mirror.scrollLeft;
    }
    syncingRef.current = false;
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateMetrics = () => {
      const hasOverflow = viewport.scrollWidth > viewport.clientWidth + 1;
      setShowMirror(hasOverflow);
      setMirrorWidth(viewport.scrollWidth);
      if (mirrorRef.current) {
        mirrorRef.current.scrollLeft = viewport.scrollLeft;
      }
    };

    updateMetrics();

    const observer = new ResizeObserver(updateMetrics);
    observer.observe(viewport);
    const table = viewport.querySelector('table');
    if (table) observer.observe(table);

    const onViewportScroll = () => syncScroll('viewport');
    viewport.addEventListener('scroll', onViewportScroll, { passive: true });

    return () => {
      observer.disconnect();
      viewport.removeEventListener('scroll', onViewportScroll);
    };
  }, [syncScroll, children]);

  useEffect(() => {
    const mirror = mirrorRef.current;
    if (!mirror || !showMirror) return;

    const onMirrorScroll = () => syncScroll('mirror');
    mirror.addEventListener('scroll', onMirrorScroll, { passive: true });
    return () => mirror.removeEventListener('scroll', onMirrorScroll);
  }, [showMirror, syncScroll]);

  return (
    <div className={`crud-table-scroll-shell elemento${className ? ` ${className}` : ''}`} id={id} data-maint-id="qtabe1">
      <span className="maint-tag">qtabe1</span>
      <div ref={viewportRef} className="table-wrap">
        {children}
      </div>
      {showMirror && (
        <div ref={mirrorRef} className="table-hscroll-mirror" aria-hidden="true">
          <div className="table-hscroll-mirror-spacer" style={{ width: mirrorWidth }} />
        </div>
      )}
    </div>
  );
}
