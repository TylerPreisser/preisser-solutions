/**
 * Hero background "P" mark polygon geometry and 7-viewport anchor table.
 *
 * MARK_BODY / MARK_WEDGE are the literal traced pixel contour of the
 * Preisser Solutions mark inside its 1024x1024 native coordinate box
 * (IoU 0.9937 against ps-logo.webp). Drawn with "evenodd" fill rule so
 * the counter remains open.
 *
 * MARK_ANCHORS pins the owner's measured tight ink box at seven viewports
 * (DEC-029). markAnchor() interpolates piecewise-linearly on hero width
 * and clamps at both ends (393 and 1920).
 */

export type RGB = [number, number, number];

export interface MarkAnchor {
  readonly vw: number;
  readonly hF: number;
  readonly xF: number;
  readonly yF: number;
}

export const BOX = 1024;
export const MARK_X0 = 85;
export const MARK_Y0 = 116;
export const MARK_W = 895;
export const MARK_H = 790;

export const MARK_BODY: readonly number[] = [
  121, 116, 121, 117, 123.3, 118.7, 239.6, 194.4, 315.2, 242.8, 316, 244, 537, 244,
  552, 243, 721, 243, 729, 244, 738, 244, 738.3, 244.7, 758, 249, 772.4, 257.6,
  782, 266, 782, 267, 785.3, 271.7, 791, 283, 793, 296, 793, 309, 792.3, 309.3,
  791.4, 316.4, 786.8, 332.8, 779.3, 348.3, 773, 358, 773, 359, 770.2, 361.2,
  761.8, 370.8, 751.8, 378.8, 750, 381, 749, 381, 724, 395, 705.4, 400.4,
  693.4, 403.4, 680.3, 405.3, 680, 406, 666, 407, 561, 407, 553, 408, 543, 408,
  542.7, 408.7, 514.7, 412.7, 497.6, 416.6, 482, 421, 480, 421, 479.7, 421.7,
  450.1, 432.1, 427, 442, 391, 460, 390.2, 461.2, 370.8, 472.8, 345.6, 489.6,
  323.7, 505.7, 306.6, 519.6, 305, 520, 264.2, 560.2, 251.8, 574.8, 249, 577,
  248.6, 578.6, 235.7, 594.7, 223.6, 611.6, 208.8, 633.8, 194.2, 658.2, 193, 659,
  190.3, 665.3, 168.7, 705.7, 150, 746, 147, 751, 146.6, 753.6, 127.2, 799.2,
  85, 906, 90.3, 903.3, 155.6, 856.6, 300.4, 755.4, 377.6, 700.6, 381, 699,
  384.3, 694.3, 386.8, 688.8, 410.2, 626.2, 421, 602, 422.2, 601.2, 432.2, 587.2,
  439.3, 579.3, 458, 564, 480, 553, 497.7, 546.7, 498, 546, 513.7, 542.7,
  533.7, 539.7, 534, 539, 543, 539, 551, 538, 744, 538, 745.2, 537.2, 766.1, 535.1,
  781.4, 532.4, 802.7, 526.7, 825, 519, 852.2, 504.2, 865.4, 495.4, 877.4, 486.4,
  879, 486, 906.8, 458.8, 916.2, 447.2, 919, 445, 920.6, 441.6, 935.2, 421.2,
  952, 391, 953, 387, 962.9, 363.9, 970.3, 340.3, 971, 340, 977.3, 310.3, 979, 298,
  980, 288, 980, 261, 979.3, 260.7, 976.3, 239.7, 973.4, 228.6, 970.9, 220.1,
  963, 200, 961.8, 199.2, 951.4, 182.6, 944.8, 174.2, 924, 154, 920.6, 152.4,
  909.3, 144.7, 892, 136, 874.9, 129.1, 856.3, 123.7, 856, 123, 824.1, 117.9,
  809.2, 116.8, 808, 116,
];

export const MARK_WEDGE: readonly number[] = [
  316, 278, 273.2, 386.2, 203, 570, 204, 570, 206.8, 567.8, 213.8, 560.8,
  242.2, 529.2, 265, 506, 266.6, 505.6, 281.2, 492.2, 301.7, 475.7, 323.3, 460.3,
  327, 457, 331.2, 455.2, 363.7, 435.7, 411, 412, 415.8, 410.8, 445.1, 399.1,
  462.3, 393.3, 486.4, 386.4, 502.6, 382.6, 508, 382, 513.2, 368.2, 516, 363,
  518.1, 355.1, 543.9, 287.9, 547, 278,
];

export const MARK_ANCHORS: readonly MarkAnchor[] = [
  { vw: 393,  hF: 0.76976, xF: 0.13740, yF: 0.11737 },
  { vw: 430,  hF: 0.69989, xF: 0.12326, yF: 0.18455 },
  { vw: 768,  hF: 0.75683, xF: 0.28385, yF: 0.13867 },
  { vw: 1024, hF: 0.66661, xF: 0.59180, yF: 0.16927 },
  { vw: 1280, hF: 0.59029, xF: 0.65156, yF: 0.21250 },
  { vw: 1440, hF: 0.67476, xF: 0.59583, yF: 0.16444 },
  { vw: 1920, hF: 0.61706, xF: 0.51875, yF: 0.18981 },
];

export function markAnchor(w: number): MarkAnchor {
  const a = MARK_ANCHORS;
  if (w <= a[0].vw) return a[0];
  if (w >= a[a.length - 1].vw) return a[a.length - 1];
  for (let i = 1; i < a.length; i += 1) {
    if (w <= a[i].vw) {
      const lo = a[i - 1];
      const hi = a[i];
      const t = (w - lo.vw) / (hi.vw - lo.vw);
      return {
        vw: w,
        hF: lo.hF + t * (hi.hF - lo.hF),
        xF: lo.xF + t * (hi.xF - lo.xF),
        yF: lo.yF + t * (hi.yF - lo.yF),
      };
    }
  }
  return a[a.length - 1];
}
