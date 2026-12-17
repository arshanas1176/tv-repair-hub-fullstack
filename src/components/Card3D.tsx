import React, { useRef, useState } from 'react';

interface Card3DProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: (e?: React.MouseEvent<HTMLElement>) => void;
  onNavigate?: (path: string) => void;
  depth?: 'subtle' | 'medium' | 'deep';
}

export const Card3D: React.FC<Card3DProps> = ({
  children,
  className = '',
  href,
  target,
  rel,
  onClick,
  onNavigate,
  depth = 'medium',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const tiltStrength = depth === 'deep' ? 13 : depth === 'subtle' ? 6 : 10;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * tiltStrength;
    const ry = (px - 0.5) * tiltStrength;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      hovering: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  const transformStyle: React.CSSProperties = {
    transform: tilt.hovering
      ? `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-6px) scale3d(1.015, 1.015, 1.015)`
      : 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)',
    boxShadow: tilt.hovering
      ? `${-tilt.ry * 1.4}px ${tilt.rx * 1.4 + 22}px 48px -18px rgba(22, 106, 234, 0.24), 0 12px 24px -16px rgba(0, 0, 0, 0.16)`
      : undefined,
  };

  const glareOverlay = (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: tilt.hovering ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(22, 106, 234, 0.16) 0%, rgba(210, 221, 243, 0.1) 38%, transparent 70%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-200"
        style={{
          opacity: tilt.hovering ? 1 : 0,
          background: `linear-gradient(90deg, transparent 0%, #166aea ${tilt.gx}%, transparent 100%)`,
        }}
      />
    </>
  );

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    // Keep internal links in the same tab cleanly when SPA navigation is provided
    if (
      href &&
      href.startsWith('/') &&
      target !== '_blank' &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      onNavigate
    ) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={handleAnchorClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`card-3d block overflow-hidden ${className}`}
        style={transformStyle}
      >
        <div ref={containerRef} className="relative h-full w-full">
          {glareOverlay}
          <div className="relative z-10 h-full card-3d-inner">{children}</div>
        </div>
      </a>
    );
  }

  return (
    <div
      ref={containerRef}
      onClick={(e) => onClick?.(e)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`card-3d overflow-hidden ${className}`}
      style={transformStyle}
    >
      {glareOverlay}
      <div className="relative z-10 h-full card-3d-inner">{children}</div>
    </div>
  );
};
