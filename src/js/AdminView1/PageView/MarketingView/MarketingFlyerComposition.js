import React from 'react';
import { AbsoluteFill, Audio, Sequence, Video, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import defaultGgLogo from '../../../img/GG-2 copy.png';

function isSafeRemotionAudioSrc(src) {
  return typeof src === 'string' && /^(data:audio\/[a-z0-9.+-]+;base64,|https:\/\/)/i.test(src.trim());
}

/**
 * Pure timeline builder for "Before -> After Beat-Drop Showcase" 9:16 Reels (Rule 268).
 * - Intro Hook (0 -> beatDropOffsetSec, default 4.0s): First clip/photo with slow zoom-in (1.0 -> 1.15).
 * - Fast Showcase Cuts (~1.0s each starting right at beatDropOffsetSec): Remaining up to 7 clips/photos.
 * - Clean End-Card (last 2.0s = 60 frames): Opaque GlobalGateBrandStamp full card.
 */
export function computeBeatDropTimeline({ mediaItems = [], beatDropOffsetSec = 4.0, fps = 30 } = {}) {
  const safeFps = Math.max(15, Number(fps) || 30);
  const validItems = (Array.isArray(mediaItems) ? mediaItems : [])
    .filter((item) => item && typeof (item.src || item.dataUrl || item) === 'string' && (item.src || item.dataUrl || item).length > 10)
    .slice(0, 8);

  const offsetSec = Math.max(1.0, Math.min(12.0, Number(beatDropOffsetSec) || 4.0));
  const beatDropFrames = Math.round(offsetSec * safeFps);
  const endCardDuration = Math.round(2.0 * safeFps); // 2.0s clean end-card (60 frames at 30fps)

  if (validItems.length === 0) {
    return {
      segments: [],
      beatDropFrames,
      endCardFrom: 0,
      endCardDuration,
      totalDurationInFrames: endCardDuration,
    };
  }

  const segments = [];
  let cursor = 0;

  validItems.forEach((raw, idx) => {
    const src = typeof raw === 'string' ? raw : (raw.src || raw.dataUrl);
    const isVideo = typeof raw === 'object'
      ? (raw.type === 'video' || /^data:video\//i.test(src) || /\.(mp4|mov|webm)(\?|$)/i.test(raw.name || ''))
      : /^data:video\//i.test(src);
    const labelRaw = typeof raw === 'object' ? String(raw.label || 'None').trim() : 'None';
    const label = (labelRaw === 'Before' || labelRaw === 'After') ? labelRaw : 'None';
    const startSec = typeof raw === 'object' && raw.startSec !== '' && raw.startSec !== undefined && raw.startSec !== null
      ? Math.max(0, Number(raw.startSec) || 0)
      : 0;
    const endSec = typeof raw === 'object' && raw.endSec !== '' && raw.endSec !== undefined && raw.endSec !== null
      ? Math.max(0, Number(raw.endSec) || 0)
      : 0;

    let durFrames;
    if (idx === 0) {
      durFrames = beatDropFrames;
    } else if (endSec > startSec) {
      durFrames = Math.max(Math.round(0.5 * safeFps), Math.min(Math.round(4.0 * safeFps), Math.round((endSec - startSec) * safeFps)));
    } else {
      durFrames = Math.round(1.0 * safeFps); // Fast ~1.0s beat-drop showcase cut
    }

    const startFrom = Math.round(startSec * safeFps);
    const endAt = endSec > startSec ? Math.round(endSec * safeFps) : undefined;

    segments.push({
      index: idx,
      role: idx === 0 ? 'intro_hook' : 'beat_cut',
      type: isVideo ? 'video' : 'image',
      src,
      label,
      from: cursor,
      durationInFrames: durFrames,
      startFrom,
      endAt,
    });
    cursor += durFrames;
  });

  return {
    segments,
    beatDropFrames,
    endCardFrom: cursor,
    endCardDuration,
    totalDurationInFrames: cursor + endCardDuration,
  };
}

/**
 * Automatic Global Gate Brand Stamp (Rule 266)
 * Deterministically locks Global Gate SARL logo, Kolwezi DRC, www.globalgate.sarl & +243 827 722 222
 * onto every AI-generated flyer and Video/Reel end-card so branding is always razor-sharp and typo-free.
 */
export const GlobalGateBrandStamp = ({ brandLogo = null, isReel = false, fullCard = false }) => {
  const logoSrc = brandLogo || defaultGgLogo;
  if (fullCard) {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 35%, #1e3a8a 0%, #0b132b 58%, #040714 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 64,
          textAlign: 'center',
          fontFamily: "'Segoe UI', 'Inter', Arial, sans-serif",
          color: '#ffffff',
        }}
      >
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 28,
            backgroundColor: '#ffffff',
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
            border: '3px solid #f59e0b',
            marginBottom: 28,
          }}
        >
          <img src={logoSrc} alt="Global Gate SARL" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
        <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: '2px', color: '#ffffff' }}>
          GLOBAL GATE SARL
        </div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '2.5px', color: '#fbbf24', marginTop: 8, textTransform: 'uppercase' }}>
          Kolwezi, DRC
        </div>
        <div
          style={{
            marginTop: 32,
            padding: '18px 36px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
            color: '#0f172a',
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: '1px',
            boxShadow: '0 12px 32px rgba(245,158,11,0.4)',
          }}
        >
          +243 827 722 222
        </div>
        <div style={{ fontSize: 24, fontWeight: 700, color: '#93c5fd', marginTop: 22, letterSpacing: '1px' }}>
          www.globalgate.sarl
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 20,
        padding: isReel ? '22px 34px' : '18px 28px',
        background: '#040714',
        borderTop: '2.5px solid #f59e0b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        fontFamily: "'Segoe UI', 'Inter', Arial, sans-serif",
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: isReel ? 58 : 48,
            height: isReel ? 58 : 48,
            borderRadius: 10,
            backgroundColor: '#ffffff',
            padding: 5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1.5px solid #f59e0b',
            flexShrink: 0,
          }}
        >
          <img src={logoSrc} alt="Global Gate SARL" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
        <div>
          <div style={{ fontSize: isReel ? 22 : 18, fontWeight: 900, letterSpacing: '1.2px', color: '#ffffff', lineHeight: 1.15 }}>
            GLOBAL GATE SARL
          </div>
          <div style={{ fontSize: isReel ? 15 : 13, fontWeight: 600, color: '#cbd5e1', marginTop: 2 }}>
            Kolwezi, DRC · <span style={{ color: '#93c5fd', fontWeight: 700 }}>www.globalgate.sarl</span>
          </div>
        </div>
      </div>

      <div
        style={{
          padding: isReel ? '12px 22px' : '9px 18px',
          borderRadius: 12,
          background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
          color: '#0f172a',
          fontWeight: 900,
          fontSize: isReel ? 20 : 17,
          letterSpacing: '0.5px',
          whiteSpace: 'nowrap',
          boxShadow: '0 6px 20px rgba(0,0,0,0.45)',
        }}
      >
        +243 827 722 222
      </div>
    </div>
  );
};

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
  aiFlyerImage = null,
  videoClips = [],
  showcaseMedia = [],
  reelStyle = 'standard',
  beatDropOffsetSec = 4.0,
  brandLogo = null,
  designMode = 'studio',
  theme = 'universal',
  aspect = 'square',
  frame = 120,
  fps = 30,
}) => {
  const palette = THEME_PALETTES[theme] || THEME_PALETTES.universal;
  const isReel = aspect === 'reel';

  // Rule 268: Before -> After Beat-Drop Showcase 9:16 Reel Mode
  // Intro Hook (0 -> beatDropOffsetSec) slow zoom 1.0 -> 1.15, Fast ~1.0s full-bleed cuts with zero text clutter, Clean 2s Brand Stamp End-Card.
  const combinedShowcase = Array.isArray(showcaseMedia) && showcaseMedia.length > 0
    ? showcaseMedia
    : (reelStyle === 'beat_drop' && Array.isArray(videoClips) ? videoClips : []);
  if (reelStyle === 'beat_drop' && combinedShowcase.length > 0) {
    const timeline = computeBeatDropTimeline({ mediaItems: combinedShowcase, beatDropOffsetSec, fps });
    return (
      <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', backgroundColor: '#040714', overflow: 'hidden' }}>
        {timeline.segments.map((seg) => {
          const localFrame = Math.max(0, frame - seg.from);
          const scale = seg.role === 'intro_hook'
            ? interpolate(localFrame, [0, seg.durationInFrames], [1.0, 1.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
            : interpolate(localFrame, [0, Math.min(10, seg.durationInFrames)], [1.06, 1.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          return (
            <Sequence key={seg.index} from={seg.from} durationInFrames={seg.durationInFrames}>
              <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#040714' }}>
                {seg.type === 'video' ? (
                  <Video
                    src={seg.src}
                    volume={0}
                    muted
                    startFrom={seg.startFrom || 0}
                    {...(seg.endAt ? { endAt: seg.endAt } : {})}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: `scale(${scale})`,
                      transformOrigin: 'center center',
                    }}
                  />
                ) : (
                  <img
                    src={seg.src}
                    alt={seg.label !== 'None' ? seg.label : 'Showcase Frame'}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: `scale(${scale})`,
                      transformOrigin: 'center center',
                    }}
                  />
                )}
                {seg.label !== 'None' && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 52,
                      left: 40,
                      zIndex: 15,
                      padding: '10px 24px',
                      borderRadius: 999,
                      backgroundColor: seg.label === 'Before' ? 'rgba(15,23,42,0.82)' : 'rgba(245,158,11,0.92)',
                      color: seg.label === 'Before' ? '#f8fafc' : '#0f172a',
                      border: seg.label === 'Before' ? '2px solid rgba(255,255,255,0.45)' : '2px solid #fef3c7',
                      fontFamily: "'Segoe UI', 'Inter', Arial, sans-serif",
                      fontSize: 22,
                      fontWeight: 900,
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    }}
                  >
                    {seg.label}
                  </div>
                )}
              </div>
            </Sequence>
          );
        })}

        <Sequence from={timeline.endCardFrom} durationInFrames={timeline.endCardDuration}>
          <GlobalGateBrandStamp brandLogo={brandLogo} isReel={true} fullCard={true} />
        </Sequence>
      </div>
    );
  }

  // Rule 266: Standard Video / Reel Mode — compose uploaded video clips with dynamic text overlays,
  // smooth transitions, and an automatic Global Gate Brand Stamp end-card (9:16 Reel).
  const safeVideoClips = Array.isArray(videoClips)
    ? videoClips.filter((v) => typeof (v?.src || v?.dataUrl || v) === 'string' && (v?.src || v?.dataUrl || v).length > 10)
    : [];
  if (safeVideoClips.length > 0) {
    const clipFrames = 90;
    const totalClipsFrames = safeVideoClips.length * clipFrames;
    const overlayOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', backgroundColor: '#040714', overflow: 'hidden' }}>
        {safeVideoClips.map((clip, idx) => {
          const clipSrc = typeof clip === 'string' ? clip : (clip.src || clip.dataUrl);
          const startFrom = typeof clip === 'object' && Number(clip.startSec) > 0 ? Math.round(Number(clip.startSec) * fps) : 0;
          const endAt = typeof clip === 'object' && Number(clip.endSec) > Number(clip.startSec || 0) ? Math.round(Number(clip.endSec) * fps) : undefined;
          return (
            <Sequence key={idx} from={idx * clipFrames} durationInFrames={clipFrames}>
              <Video
                src={clipSrc}
                volume={0}
                muted
                startFrom={startFrom}
                {...(endAt ? { endAt } : {})}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Sequence>
          );
        })}

        {/* Dynamic Top Offer Overlay during clips */}
        {frame < totalClipsFrames && (
          <div
            style={{
              position: 'absolute',
              top: 44,
              left: 36,
              right: 36,
              zIndex: 15,
              opacity: overlayOpacity,
              fontFamily: "'Segoe UI', 'Inter', Arial, sans-serif",
            }}
          >
            {badge ? (
              <div
                style={{
                  display: 'inline-block',
                  padding: '8px 20px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(15,23,42,0.85)',
                  border: '2px solid #f59e0b',
                  color: '#fbbf24',
                  fontWeight: 900,
                  fontSize: 18,
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  marginBottom: 14,
                }}
              >
                {String(badge).toUpperCase()}
              </div>
            ) : null}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(4,7,20,0.82), rgba(15,23,42,0.72))',
                borderLeft: '6px solid #f59e0b',
                borderRadius: 16,
                padding: '18px 24px',
                color: '#ffffff',
                fontSize: isReel ? 42 : 34,
                fontWeight: 900,
                lineHeight: 1.12,
                textShadow: '0 4px 16px rgba(0,0,0,0.6)',
              }}
            >
              {String(headline || 'GLOBAL GATE OFFER').toUpperCase()}
            </div>
          </div>
        )}

        {/* Persistent Brand Stamp on clips + Full End-Card after clips */}
        {frame < totalClipsFrames ? (
          <GlobalGateBrandStamp brandLogo={brandLogo} isReel={isReel} fullCard={false} />
        ) : (
          <GlobalGateBrandStamp brandLogo={brandLogo} isReel={isReel} fullCard={true} />
        )}
      </div>
    );
  }

  // Rule 265 / 266: When AI Design mode supplies a custom generated poster,
  // render it full-bleed with subtle Ken Burns motion + Automatic Global Gate Brand Stamp.
  if (designMode === 'nairobi_ai' && aiFlyerImage && typeof aiFlyerImage === 'string') {
    const zoomScale = interpolate(frame, [0, 150], [1.0, 1.04], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          backgroundColor: '#040714',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src={aiFlyerImage}
          alt={headline || 'Promotional Flyer'}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${zoomScale})`,
            transformOrigin: 'center center',
          }}
        />
        <GlobalGateBrandStamp brandLogo={brandLogo} isReel={isReel} fullCard={false} />
      </div>
    );
  }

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

  const cleanHeadlineLen = String(headline || '').length;
  const headlineFontSize =
    cleanHeadlineLen > 60
      ? (isReel ? 42 : 34)
      : cleanHeadlineLen > 42
        ? (isReel ? 48 : 38)
        : cleanHeadlineLen > 26
          ? (isReel ? 56 : 46)
          : (isReel ? 66 : 56);

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        background: palette.bg,
        fontFamily: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
        color: palette.textPrimary,
        padding: isReel ? '58px 56px' : '44px 48px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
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
          <img
            src={productImage}
            alt="Product Showcase"
            style={{
              maxWidth: '92%',
              maxHeight: isReel ? 640 : 340,
              objectFit: 'contain',
              borderRadius: 16,
              filter: 'drop-shadow(0 18px 34px rgba(0,0,0,0.55))',
            }}
          />
        ) : (
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: isReel ? '28px 24px' : '16px 24px',
            }}
          >
            {/* Concentric ambient studio rings */}
            <div
              style={{
                position: 'absolute',
                width: isReel ? 460 : 310,
                height: isReel ? 460 : 310,
                borderRadius: '50%',
                border: `1px dashed ${palette.accentBorder}`,
                opacity: 0.45,
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                width: isReel ? 330 : 220,
                height: isReel ? 330 : 220,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${palette.accentSoft} 0%, transparent 72%)`,
                pointerEvents: 'none',
              }}
            />

            {/* Studio Crest */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                padding: '8px 20px',
                borderRadius: 999,
                background: palette.accentSoft,
                border: `1.5px solid ${palette.accentBorder}`,
                color: palette.accent,
                fontSize: isReel ? 16 : 13,
                fontWeight: 800,
                letterSpacing: '2.2px',
                textTransform: 'uppercase',
              }}
            >
              GLOBAL GATE STUDIO · KOLWEZI
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                marginTop: 12,
                fontSize: isReel ? 34 : 26,
                fontWeight: 900,
                letterSpacing: '0.5px',
                color: '#ffffff',
                textAlign: 'center',
              }}
            >
              TURNKEY ENGINEERING & SUPPLY
            </div>

            {/* 4 Core Division Showcase Cards */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                marginTop: isReel ? 28 : 16,
                width: '94%',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: isReel ? 16 : 10,
              }}
            >
              {[
                { icon: '☀️', label: 'SOLAR & POWER', detail: 'Inverters · Lithium · Backup' },
                { icon: '🏗️', label: 'CONSTRUCTION', detail: 'Civil Works · Blocks · Steel' },
                { icon: '🛡️', label: 'SECURITY & CCTV', detail: 'Access Control · Alarms' },
                { icon: '⚙️', label: 'INDUSTRIAL B2B', detail: 'Tools · Fleet · Procurement' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 14,
                    padding: isReel ? '18px 18px' : '11px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div style={{ fontSize: isReel ? 30 : 22, lineHeight: 1 }}>{item.icon}</div>
                  <div>
                    <div style={{ fontSize: isReel ? 16 : 13, fontWeight: 800, color: palette.accent, letterSpacing: '0.6px' }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: isReel ? 14 : 11.5, color: palette.textMuted, marginTop: 2 }}>
                      {item.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                marginTop: isReel ? 24 : 12,
                fontSize: isReel ? 15 : 12,
                color: palette.textMuted,
                fontWeight: 700,
                letterSpacing: '1.6px',
                textTransform: 'uppercase',
              }}
            >
              CERTIFIED STANDARDS · RAPID DELIVERY · FULL WARRANTY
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
    </div>
  );
};

export const MarketingFlyerComposition = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeAudioSrc = isSafeRemotionAudioSrc(props.audioSrc) ? props.audioSrc.trim() : null;
  return (
    <AbsoluteFill>
      {safeAudioSrc ? <Audio src={safeAudioSrc} volume={0.65} /> : null}
      <StudioFlyerView {...props} frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};

export const MarketingFlyerStill = (props) => {
  return <StudioFlyerView {...props} frame={120} fps={30} />;
};
