'use client';

import { useEffect, useRef, useState } from 'react';

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [containerHeight, setContainerHeight] = useState(undefined);
  const [loadedMap, setLoadedMap] = useState({}); // { src: true }

  const intervalRef = useRef(null);
  const containerRef = useRef(null);
  const imgRefs = useRef([]);

  const desktopImages = ['/slider/5.png', '/slider/1.png', '/slider/3.png'];
  const mobileImages = ['/slider/mobilehero.jpeg', '/slider/heroimageone.png', '/slider/MobileHero3.png'];
  const images = isMobile ? mobileImages : desktopImages;

  // Breakpoint listener
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Keep index in range if set switches
  useEffect(() => {
    if (current >= images.length) setCurrent(0);
  }, [images.length, current]);

  // Autoplay only after at least one image is loaded
  useEffect(() => {
    if (isPaused || images.length <= 1) return;
    const anyLoaded = images.some(src => loadedMap[src]);
    if (!anyLoaded) return;

    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCurrent(prev => (prev + 1) % images.length);
    }, 5000);
    return () => intervalRef.current && clearInterval(intervalRef.current);
  }, [images, isPaused, loadedMap]);

  const recalcHeight = () => {
    const container = containerRef.current;
    const img = imgRefs.current[current];
    if (!container || !img) return;

    const w = img.naturalWidth || img.clientWidth || 0;
    const h = img.naturalHeight || img.clientHeight || 0;
    const cw = container.clientWidth || 0;

    if (w > 0 && h > 0 && cw > 0) {
      setContainerHeight(cw * (h / w));
    }
  };

  // Recalc on slide change / resize
  useEffect(() => {
    recalcHeight();
    const onResize = () => recalcHeight();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, images]);

  const handleLoad = (src) => {
    setLoadedMap(prev => ({ ...prev, [src]: true }));
    recalcHeight();
  };

  const handleError = (src) => {
    console.error(`[HeroSlider] Failed to load: ${src}. Check path/filename case and that the file is in public/slider`);
  };

  const goTo = idx => setCurrent((idx + images.length) % images.length);
  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  return (
    <section
      className="relative w-full overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* minHeight taaki first paint zero-height na ho */}
      <div
        ref={containerRef}
        style={{ height: containerHeight, minHeight: 200 }}
        className="relative w-full transition-[height] duration-300 ease-in-out"
      >
        {images.map((src, i) => (
          <div
            key={src}  // key=src to prevent remount weirdness
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${i === current ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden={i !== current}
          >
            <img
              ref={el => (imgRefs.current[i] = el)}
              src={src}
              alt=""
              className="block w-full h-auto object-contain select-none"
              onLoad={() => handleLoad(src)}
              onError={() => handleError(src)}
              loading={i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
            />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/30 to-transparent" />

      <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-3 md:px-6">
        <button
          type="button"
          onClick={prev}
          className="group inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Previous slide"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" className="-ml-0.5">
            <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={next}
          className="group inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Next slide"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" className="ml-0.5">
            <path d="M8.59 16.59 10 18l6-6-6-6-1.41 1.41L13.17 12z" />
          </svg>
        </button>
      </div>

      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
        {images.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === current ? 'true' : undefined}
            className={`h-2.5 w-2.5 rounded-full transition-all ${i === current ? 'bg-white w-5' : 'bg-white/60 hover:bg-white/80'}`}
          />
        ))}
      </div>
    </section>
  );
}
