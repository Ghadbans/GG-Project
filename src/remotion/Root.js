import React from 'react';
import { Composition } from 'remotion';
import { MarketingFlyerComposition } from '../js/AdminView1/PageView/MarketingView/MarketingFlyerComposition';

export const RemotionRoot = () => {
  const defaultProps = {
    badge: 'SPECIAL OFFER',
    headline: 'GLOBAL GATE COMMERCIAL OFFER',
    subtitle: 'Turnkey engineering, solar, construction & security equipment in Kolwezi.',
    slogan: 'Quality equipment, rapid installation, and trusted support across Lualaba.',
    badges: [],
    productImage: null,
    theme: 'universal',
  };

  return (
    <>
      <Composition
        id="GlobalGateSquareFlyer"
        component={MarketingFlyerComposition}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{ ...defaultProps, aspect: 'square' }}
      />
      <Composition
        id="GlobalGateVerticalReel"
        component={MarketingFlyerComposition}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ...defaultProps, aspect: 'reel' }}
      />
    </>
  );
};
