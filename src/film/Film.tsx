import React, { useMemo } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import "../engine/motion";
import { compile } from "../engine/timeline";
import { EpisodeView, EpisodeProps } from "../engine/Episode";
import { buildSegments, applyLooks, Seg } from "./build";

let SEGS: Seg[] | null = null;
export const segments = () => (SEGS ??= buildSegments());

const SegView: React.FC<{ seg: Seg }> = ({ seg }) => {
  const tl = useMemo(() => { applyLooks(seg.code); return compile(seg.key, 5, { audio: seg.audio }); }, [seg]);
  const props = { tl, handheld: 0, bubbles: true, boil: false, grain: false, debug: false, env: seg.env, upgrade: true, rain: 0, thunder: false, subs: false, mascot: false, yearCards: false, cinema: true } as unknown as EpisodeProps;
  return <EpisodeView {...(props as any)} />;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {segments().map((s) => (
      <Sequence key={s.key} from={s.start} durationInFrames={s.dur} layout="none">
        <AbsoluteFill><SegView seg={s} /></AbsoluteFill>
      </Sequence>
    ))}
  </AbsoluteFill>
);
