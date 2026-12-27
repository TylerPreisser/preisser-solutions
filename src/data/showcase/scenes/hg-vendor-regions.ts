// ACORD 25 raster shown by HG Oil's Vendor Insurance scene and the four regions
// its checks outline, in the form's native 816 x 1056 px.
export const ACORD_IMAGE = {
  src: "/images/demos/hg-oil/acord25-prairie-dog.png",
  thumb: "/images/demos/hg-oil/acord25-prairie-dog-thumb.webp",
  width: 1224,
  height: 1584,
  nativeW: 816,
  nativeH: 1056,
  bytes: 72711,
  thumbBytes: 29992,
} as const;

export const ACORD_REGIONS = {
  type: { x: 31, y: 378, w: 230, h: 289 },
  dates: { x: 427, y: 378, w: 132, h: 289 },
  limits: { x: 559, y: 378, w: 226, h: 289 },
  holder: { x: 31, y: 799, w: 377, h: 116 },
} as const;
