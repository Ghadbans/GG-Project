import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const THEME_PALETTES = {
  universal: {
    bg: 'radial-gradient(circle at 22% 18%, #1e3a8a 0%, #0b132b 55%, #040714 100%)',
    accent: '#f59e0b',
    accentSoft: 'rgba(245, 158, 11, 0.16)',
    accentBorder: 'rgba(245, 158, 11, 0.45)',
    secondary: '#38bdf8',
    cardBg: 'rgba(15, 23, 42, 0.72)',
    pillBg: 'rgba(255, 255, 255, 0.06)',
    textPrimary: '#ffffff',
    textMuted: '#cbd5e1',
  },
  villa: {
    bg: 'radial-gradient(circle at 20% 18%, #78350f 0%, #1c1917 55%, #09090b 100%)',
    accent: '#fbbf24',
    accentSoft: 'rgba(251, 191, 36, 0.18)',
    accentBorder: 'rgba(251, 191, 36, 0.5)',
    secondary: '#fde68a',
    cardBg: 'rgba(28, 25, 23, 0.78)',
    pillBg: 'rgba(255, 255, 255, 0.07)',
    textPrimary: '#ffffff',
    textMuted: '#e7e5e4',
  },
  corporate: {
    bg: 'radial-gradient(circle at 25% 15%, #1d4ed8 0%, #0f172a 58%, #020617 100%)',
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    accentBorder: 'rgba(56, 189, 248, 0.48)',
    secondary: '#a5b4fc',
    cardBg: 'rgba(15, 23, 42, 0.78)',
    pillBg: 'rgba(255, 255, 255, 0.06)',
    textPrimary: '#ffffff',
    textMuted: '#cbd5e1',
  },
  industrial: {
    bg: 'radial-gradient(circle at 22% 18%, #9a3412 0%, #18181b 56%, #09090b 100%)',
    accent: '#fb923c',
    accentSoft: 'rgba(251, 146, 60, 0.18)',
    accentBorder: 'rgba(251, 146, 60, 0.5)',
    secondary: '#facc15',
    cardBg: 'rgba(24, 24, 27, 0.8)',
    pillBg: 'rgba(255, 255, 255, 0.06)',
    textPrimary: '#ffffff',
    textMuted: '#d4d4d8',
  },
  solar: {
    bg: 'radial-gradient(circle at 25% 18%, #065f46 0%, #064e3b 42%, #022c22 100%)',
    accent: '#34d399',
    accentSoft: 'rgba(52, 211, 153, 0.18)',
    accentBorder: 'rgba(52, 211, 153, 0.5)',
    secondary: '#fde047',
    cardBg: 'rgba(2, 44, 34, 0.76)',
    pillBg: 'rgba(255, 255, 255, 0.07)',
    textPrimary: '#ffffff',
    textMuted: '#d1fae5',
  },
};

export const StudioFlyerView = ({
  badge = 'SPECIAL OFFER',
  headline = 'GLOBAL GATE COMMERCIAL OFFER',
  subtitle = 'Turnkey engineering, solar, construction & security equipment in Kolwezi.',
  slogan = 'Quality equipment, rapid installation, and trusted support across Lualaba.',
  badges = [],
  productImage = null,
  theme = 'universal',
  aspect = 'square',
  frame = 120,
  fps = 30,
}) => {
  const palette = THEME_PALETTES[theme] || THEME_PALETTES.universal;
  const isReel = aspect === 'reel';

  const headerProgress = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const heroProgress = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 95 } });
  const stageProgress = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 15, stiffness: 90 } });
  const badgesProgress = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 16, stiffness: 100 } });

  const headerY = interpolate(headerProgress, [0, 1], [-24, 0]);
  const heroY = interpolate(heroProgress, [0, 1], [28, 0]);
  const stageScale = interpolate(stageProgress, [0, 1], [0.92, 1]);
  const badgesY = interpolate(badgesProgress, [0, 1], [24, 0]);

  const featureBadges = Array.isArray(badges) && badges.length > 0
    ? badges.slice(0, 4)
    : [
        { icon: '⚡', title: 'Fast Delivery', sub: 'Kolwezi & Lualaba' },
        { icon: '🛡️', title: 'Certified Quality', sub: 'Genuine Warranty' },
        { icon: '🔧', title: 'Pro Support', sub: 'Turnkey Service' },
        { icon: '💬', title: 'Direct Order', sub: 'WhatsApp Ready' },
      ];

  const headlineFontSize = headline.length > 42 ? (isReel ? 54 : 44) : headline.length > 26 ? (isReel ? 62 : 52) : (isReel ? 70 : 60);

  return (
    <AbsoluteFill
      style={{
        background: palette.bg,
        fontFamily: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
        color: palette.textPrimary,
        padding: isReel ? '58px 56px' : '44px 48px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Subtle architectural grid & ambient glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: isReel ? '28%' : '22%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: isReel ? 760 : 680,
          height: isReel ? 760 : 680,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${palette.accentSoft} 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Top Brand & Offer Pill */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: headerProgress,
          transform: `translateY(${headerY}px)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: `linear-gradient(135deg, ${palette.accent}, ${palette.secondary})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0f172a',
              fontWeight: 900,
              fontSize: 20,
              letterSpacing: '-0.5px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            }}
          >
            GG
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '1.2px', color: '#ffffff' }}>
              GLOBAL GATE SARL
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '2px', color: palette.textMuted, textTransform: 'uppercase' }}>
              General Services · Kolwezi, DRC
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '10px 22px',
            borderRadius: 999,
            background: palette.accentSoft,
            border: `1.5px solid ${palette.accentBorder}`,
            color: palette.accent,
            fontWeight: 800,
            fontSize: 15,
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
            boxShadow: '0 4px 18px rgba(0,0,0,0.25)',
          }}
        >
          {String(badge || 'SPECIAL OFFER').toUpperCase()}
        </div>
      </div>

      {/* Hero Headline & Subtitle */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          marginTop: isReel ? 28 : 16,
          opacity: heroProgress,
          transform: `translateY(${heroY}px)`,
        }}
      >
        <div
          style={{
            fontSize: headlineFontSize,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: '-1px',
            color: '#ffffff',
            textShadow: '0 6px 24px rgba(0,0,0,0.45)',
            wordBreak: 'break-word',
          }}
        >
          {String(headline || 'GLOBAL GATE OFFER').toUpperCase()}
        </div>
        {subtitle && (
          <div
            style={{
              marginTop: 14,
              fontSize: isReel ? 26 : 21,
              fontWeight: 500,
              lineHeight: 1.35,
              color: palette.textMuted,
              maxWidth: '95%',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      {/* Center Studio Product Showcase Stage */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          flex: 1,
          margin: isReel ? '36px 0' : '22px 0',
          borderRadius: 28,
          background: palette.cardBg,
          border: `1px solid ${palette.accentBorder}`,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          padding: 28,
          opacity: stageProgress,
          transform: `scale(${stageScale})`,
        }}
      >
        {/* Floor pedestal reflection */}
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            width: '66%',
            height: 26,
            borderRadius: '50%',
            background: `radial-gradient(ellipse at center, ${palette.accentBorder} 0%, transparent 72%)`,
            filter: 'blur(6px)',
          }}
        />
        {productImage ? (
          <Img
            src={productImage}
            style={{
              maxWidth: '92%',
              maxHeight: isReel ? 640 : 340,
              objectFit: 'contain',
              borderRadius: 16,
              filter: 'drop-shadow(0 18px 34px rgba(0,0,0,0.55))',
            }}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '24px 36px' }}>
            <div
              style={{
                display: 'inline-block',
                padding: '12px 28px',
                borderRadius: 16,
                background: palette.accentSoft,
                border: `1.5px solid ${palette.accentBorder}`,
                color: palette.accent,
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: '2px',
              }}
            >
              CERTIFIED QUALITY
            </div>
            <div style={{ marginTop: 14, fontSize: 18, color: palette.textMuted, fontWeight: 600, letterSpacing: '1px' }}>
              ENGINEERED FOR PERFORMANCE · GLOBAL GATE STANDARDS
            </div>
          </div>
        )}
      </div>

      {/* Feature Badges Grid */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: isReel ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          gap: 14,
          opacity: badgesProgress,
          transform: `translateY(${badgesY}px)`,
        }}
      >
        {featureBadges.map((b, idx) => (
          <div
            key={idx}
            style={{
              background: palette.pillBg,
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 16,
              padding: isReel ? '18px 18px' : '14px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div style={{ fontSize: 22 }}>{b.icon || '✓'}</div>
            <div style={{ fontSize: isReel ? 19 : 15, fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
              {b.title}
            </div>
            {b.sub && (
              <div style={{ fontSize: isReel ? 15 : 12, color: palette.textMuted, fontWeight: 500 }}>
                {b.sub}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer CTA Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          marginTop: isReel ? 28 : 18,
          paddingTop: 16,
          borderTop: '1px solid rgba(255,255,255,0.14)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ fontSize: isReel ? 18 : 15, fontWeight: 600, color: palette.textMuted, maxWidth: '60%' }}>
          {slogan}
        </div>
        <div
          style={{
            padding: isReel ? '14px 24px' : '11px 20px',
            borderRadius: 14,
            background: `linear-gradient(135deg, ${palette.accent}, ${palette.secondary})`,
            color: '#0f172a',
            fontWeight: 900,
            fontSize: isReel ? 20 : 16,
            letterSpacing: '0.5px',
            whiteSpace: 'nowrap',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          📲 +243 827 722 222
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MarketingFlyerComposition = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <StudioFlyerView {...props} frame={frame} fps={fps} />;
};

export const MarketingFlyerStill = (props) => {
  return <StudioFlyerView {...props} frame={120} fps={30} />;
};
