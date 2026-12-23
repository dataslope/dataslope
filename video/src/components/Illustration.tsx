import React, { useState } from "react";
import { getInputProps, Img, staticFile, useDelayRender } from "remotion";

/**
 * How many device pixels each of an image's own pixels is drawn across, at
 * the scale this frame is rendering at. Above 1 the image is being stretched,
 * which a 4K render (--scale=2) shows as soft edges; `npm run check:frames`
 * collects these from every composition.
 */
const stretch = (img: HTMLImageElement) =>
  Math.min(img.offsetWidth / img.naturalWidth, img.offsetHeight / img.naturalHeight) * window.devicePixelRatio;

/**
 * The image as `npm run check:frames` draws it. That check renders no pictures
 * (imageFormat "none"), and Remotion's <Img> draws nothing in such a render,
 * so it would find no image to measure. This holds the frame until the file
 * has loaded, then logs its size.
 */
const MeasuredImg: React.FC<{ src: string; name: string; style: React.CSSProperties }> = ({ src, name, style }) => {
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender(`Measuring ${name}`));
  return (
    // eslint-disable-next-line @remotion/warn-native-media-tag
    <img
      src={src}
      alt=""
      style={style}
      onError={() => continueRender(handle)}
      onLoad={(e) => {
        const img = e.currentTarget;
        if (img.naturalWidth && img.offsetWidth) {
          const s = stretch(img);
          const report = `[illustration] ${name} ${img.naturalWidth}x${img.naturalHeight} drawn in ${img.offsetWidth}x${img.offsetHeight} at ${window.devicePixelRatio}x: ${s.toFixed(2)}`;
          if (s > 1) console.warn(`${report}, stretched beyond its pixels`);
          else console.debug(report);
        }
        continueRender(handle);
      }}
    />
  );
};

/**
 * An isometric cut-out from the video's illustrations.json, generated and
 * trimmed by `npm run illustrations -- <video>` into
 * public/images/<video>/<id>.webp.
 */
export const Illustration: React.FC<{
  video: string;
  id: string;
  style?: React.CSSProperties;
}> = ({ video, id, style }) => {
  const src = staticFile(`images/${video}/${id}.webp`);
  const css: React.CSSProperties = { display: "block", objectFit: "contain", ...style };
  return (getInputProps() as { audit?: unknown }).audit ? (
    <MeasuredImg src={src} name={`${video}/${id}`} style={css} />
  ) : (
    <Img src={src} alt="" style={css} />
  );
};
