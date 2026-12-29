// This file explains what every measurement means and turns them into scores!
// Want to add a new one? Write the math in analysis.js, then add it to the METRICS list below.

import * as math from './analysis.js';

// The five groups on the screen, and how much each one counts towards the overall score (adds up to 1)
export const GROUPS = {
    symmetry: { label: 'Symmetry', weight: 0.25 },
    proportions: { label: 'Proportions', weight: 0.25 },
    eyes: { label: 'Eyes & Brows', weight: 0.2 },
    midface: { label: 'Nose & Midface', weight: 0.15 },
    jaw: { label: 'Mouth & Jaw', weight: 0.15 }
};

// mean = the average, std = how spread out people are.
// We got these by running this exact code on 1,397 front-facing photos from LFW, a public face research dataset.
//
// best:  'middle' = closest to average scores highest, 'high' = more is better, 'low' = less is better
// words: what to call a low, normal, and high value
// more:  finishes the sentence "___ than 70% of faces"
// lines: which face dots to connect when you tap the card
export const METRICS = [
    // Symmetry
    { key: 'facial_symmetry', group: 'symmetry', label: 'Symmetry', unit: '%', calculate: math.calculateFacialSymmetry, mean: 91.2, std: 4.6, min: 70, max: 100, best: 'high', words: ['UNEVEN', 'GOOD', 'EXCELLENT'], more: 'More even', about: 'How closely the left side of your face mirrors the right side.', lines: [[168, 152], [33, 263], [133, 362], [234, 454], [61, 291], [58, 288]] },
    { key: 'eye_match', group: 'symmetry', label: 'Eye Match', unit: '%', calculate: math.calculateEyeMatch, mean: 85.9, std: 12.2, min: 40, max: 100, best: 'high', words: ['DIFFERENT', 'SIMILAR', 'MATCHING'], more: 'More alike', about: 'How close your two eyes are in size.', lines: [[33, 133], [159, 145], [362, 263], [386, 374]] },
    { key: 'mouth_level', group: 'symmetry', label: 'Mouth Level', unit: '°', calculate: math.calculateMouthLevel, mean: 1.3, std: 1.1, min: 0, max: 6, best: 'low', words: ['LEVEL', 'SLIGHT TILT', 'TILTED'], more: 'More tilted', about: 'How far your mouth is from being parallel to your eyes. 0 is perfectly level.', lines: [[33, 263], [61, 291]] },

    // Proportions
    { key: 'golden_ratio', group: 'proportions', label: 'Golden Ratio', unit: '%', calculate: math.calculateGoldenRatio, mean: 76.8, std: 4.7, min: 55, max: 100, best: 'high', words: ['FAR', 'CLOSE', 'VERY CLOSE'], more: 'Closer', about: 'How close four parts of your face are to 1.618, the ratio artists have used for centuries.', lines: [[10, 152], [234, 454], [61, 291], [129, 358]] },
    { key: 'facial_fifths', group: 'proportions', label: 'Facial Fifths', unit: '%', calculate: math.calculateFacialFifths, mean: 87.6, std: 3.3, min: 72, max: 100, best: 'high', words: ['UNEVEN', 'EVEN', 'VERY EVEN'], more: 'More even', about: 'Artists split a face into five equal strips, each one eye wide. This is how even yours are.', lines: [[234, 33], [33, 133], [133, 362], [362, 263], [263, 454]] },
    { key: 'face_balance', group: 'proportions', label: 'Face Balance', unit: '', calculate: math.calculateFaceBalance, mean: 0.71, std: 0.086, min: 0.4, max: 1.05, best: 'middle', words: ['LONGER LOWER', 'BALANCED', 'LONGER MIDDLE'], more: 'Longer in the middle', about: 'The middle of your face (brow to nose) compared to the lower part (nose to chin).', lines: [[168, 2], [2, 152]] },
    { key: 'face_length', group: 'proportions', label: 'Face Length', unit: '', calculate: math.calculateFaceLength, mean: 1.183, std: 0.057, min: 0.98, max: 1.4, best: 'middle', words: ['SHORT', 'BALANCED', 'LONG'], more: 'Longer', about: 'How tall your face is compared to how wide it is.', lines: [[10, 152], [234, 454]] },
    { key: 'forehead_width', group: 'proportions', label: 'Forehead Width', unit: '', calculate: math.calculateForeheadWidth, mean: 0.845, std: 0.021, min: 0.76, max: 0.93, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your forehead compared to your cheekbones.', lines: [[54, 284], [234, 454]] },

    // Eyes & Brows
    { key: 'canthal_tilt', group: 'eyes', label: 'Eye Tilt', unit: '°', calculate: math.calculateCanthalTilt, mean: 2.6, std: 2.7, min: -8, max: 13, best: 'middle', words: ['DOWNTURNED', 'BALANCED', 'UPTURNED'], more: 'More upturned', about: 'The angle from the inner to the outer corner of your eyes, also called canthal tilt.', lines: [[133, 33], [362, 263]] },
    { key: 'eye_shape', group: 'eyes', label: 'Eye Shape', unit: '', calculate: math.calculateEyeShape, mean: 0.29, std: 0.071, min: 0.05, max: 0.55, best: 'middle', words: ['NARROW', 'ALMOND', 'ROUND'], more: 'Rounder', about: 'How open your eyes are compared to how wide they are.', lines: [[33, 133], [159, 145], [362, 263], [386, 374]] },
    { key: 'eye_spacing', group: 'eyes', label: 'Eye Spacing', unit: '', calculate: math.calculateEyeSpacing, mean: 1.32, std: 0.096, min: 1, max: 1.7, best: 'middle', words: ['CLOSE SET', 'BALANCED', 'WIDE SET'], more: 'Wider set', about: 'The gap between your eyes compared to the width of one eye.', lines: [[133, 362], [33, 133], [362, 263]] },
    { key: 'pupil_spacing', group: 'eyes', label: 'Pupil Spacing', unit: '', calculate: math.calculatePupilSpacing, mean: 0.449, std: 0.025, min: 0.35, max: 0.55, best: 'middle', words: ['CLOSE', 'BALANCED', 'WIDE'], more: 'Wider', about: 'The distance between your pupils compared to the width of your face.', lines: [[468, 473], [234, 454]] },
    { key: 'brow_height', group: 'eyes', label: 'Brow Height', unit: '', calculate: math.calculateBrowHeight, mean: 0.68, std: 0.119, min: 0.3, max: 1.1, best: 'middle', words: ['LOW', 'BALANCED', 'HIGH'], more: 'Higher', about: 'How far your eyebrows sit above your eyes.', lines: [[52, 468], [282, 473]] },
    { key: 'brow_tilt', group: 'eyes', label: 'Brow Tilt', unit: '°', calculate: math.calculateBrowTilt, mean: -1.3, std: 3.3, min: -13, max: 11, best: 'middle', words: ['DOWNWARD', 'STRAIGHT', 'UPWARD'], more: 'More upward', about: 'The angle from the inner to the outer end of your eyebrows.', lines: [[55, 46], [285, 276]] },

    // Nose & Midface
    { key: 'fwhr', group: 'midface', label: 'Face Width (FWHR)', unit: '', calculate: math.calculateFwhr, mean: 2.25, std: 0.184, min: 1.6, max: 2.9, best: 'middle', words: ['NARROW', 'AVERAGE', 'BROAD'], more: 'Broader', about: 'The width of your face compared to the height between your brow and your top lip.', lines: [[234, 454], [168, 0]] },
    { key: 'midface_ratio', group: 'midface', label: 'Midface Ratio', unit: '', calculate: math.calculateMidfaceRatio, mean: 0.96, std: 0.106, min: 0.6, max: 1.35, best: 'middle', words: ['COMPACT', 'BALANCED', 'LONG'], more: 'Longer', about: 'The distance from your eyes to your lips compared to the distance between your pupils.', lines: [[468, 473], [168, 0]] },
    { key: 'nose_width', group: 'midface', label: 'Nose Width', unit: '', calculate: math.calculateNoseWidth, mean: 1.23, std: 0.095, min: 0.9, max: 1.6, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your nose compared to the gap between your eyes.', lines: [[129, 358], [133, 362]] },
    { key: 'nose_shape', group: 'midface', label: 'Nose Shape', unit: '', calculate: math.calculateNoseShape, mean: 0.88, std: 0.095, min: 0.55, max: 1.25, best: 'middle', words: ['LONG', 'BALANCED', 'SHORT'], more: 'Shorter', about: 'How wide your nose is compared to how long it is.', lines: [[129, 358], [168, 2]] },

    // Mouth & Jaw
    { key: 'mouth_width', group: 'jaw', label: 'Mouth Width', unit: '', calculate: math.calculateMouthWidth, mean: 1.24, std: 0.132, min: 0.8, max: 1.75, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your mouth compared to your nose. Smiling makes it wider!', lines: [[61, 291], [129, 358]] },
    { key: 'lip_ratio', group: 'jaw', label: 'Lip Balance', unit: '', calculate: math.calculateLipRatio, mean: 1.77, std: 0.417, min: 0.5, max: 3.4, best: 'middle', words: ['FULLER TOP', 'BALANCED', 'FULLER BOTTOM'], more: 'Fuller on the bottom', about: 'How thick your bottom lip is compared to your top lip.', lines: [[0, 13], [14, 17]] },
    { key: 'chin_ratio', group: 'jaw', label: 'Chin Length', unit: '', calculate: math.calculateChinRatio, mean: 2.51, std: 0.669, min: 0.8, max: 5, best: 'middle', words: ['SHORT', 'BALANCED', 'LONG'], more: 'Longer', about: 'Your chin compared to the space between your nose and your lips.', lines: [[17, 152], [2, 0]] },
    { key: 'jaw_width', group: 'jaw', label: 'Jaw Width', unit: '', calculate: math.calculateJawWidth, mean: 0.804, std: 0.021, min: 0.72, max: 0.89, best: 'middle', words: ['TAPERED', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your jaw compared to your cheekbones.', lines: [[172, 397], [234, 454]] },
    { key: 'jaw_angle', group: 'jaw', label: 'Jaw Angle', unit: '°', calculate: math.calculateJawAngle, mean: 134.5, std: 4, min: 118, max: 151, best: 'middle', words: ['SHARP', 'BALANCED', 'SOFT'], more: 'Softer', about: 'The angle at the corner of your jaw. Smaller means a sharper corner.', lines: [[234, 172], [172, 152], [454, 397], [397, 152]] }
];

// The overall score's own average and spread, from the same 1,397 photos
export const OVERALL_STATS = { mean: 80.5, std: 7 };

// Runs every measurement on one frame
export function measureFace(landmarks, w, h) {
    const values = {};
    METRICS.forEach(metric => { values[metric.key] = metric.calculate(landmarks, w, h); });
    return values;
}

// How many "Standard Deviations" away from the average a value is
function getZScore(metric, value) {
    return (value - metric.mean) / metric.std;
}

// Turns one measurement into a score from 0 to 100
export function getScore(metric, value) {
    const z = getZScore(metric, value);
    // How far we are from the best spot. For 'high' and 'low' there's no penalty for being extra good
    let miss = Math.abs(z);
    if (metric.best === 'high') miss = Math.max(0, 1 - z);
    if (metric.best === 'low') miss = Math.max(0, 1 + z);
    return 100 * Math.exp(-0.5 * (miss / 1.5) ** 2); // A smooth hill: small misses barely hurt, big ones do
}

// Averages the scores inside each group, then mixes the groups into one overall percentage
export function getOverall(values) {
    const groups = {};
    let overall = 0;
    for (const [key, group] of Object.entries(GROUPS)) {
        const scores = METRICS.filter(metric => metric.group === key).map(metric => getScore(metric, values[metric.key]));
        groups[key] = scores.reduce((a, b) => a + b, 0) / scores.length;
        overall += groups[key] * group.weight;
    }
    return { overall, groups };
}

// The three measurements that scored the highest
export function getStrongest(values) {
    return [...METRICS].sort((a, b) => getScore(b, values[b.key]) - getScore(a, values[a.key])).slice(0, 3);
}

// Picks the word and color for a measurement
export function getRating(metric, value) {
    const z = getZScore(metric, value);
    const text = z < -0.67 ? metric.words[0] : z > 0.67 ? metric.words[2] : metric.words[1]; // Half of all people land in the middle
    const score = getScore(metric, value);
    return { text, className: score >= 80 ? 'good' : score >= 50 ? 'avg' : 'bad' };
}

// A complex math function (Error Function) used to calculate Bell-Curve Percentiles
function erf(x) {
    const a1 =  0.254829592;
    const a2 = -0.284496736;
    const a3 =  1.421413741;
    const a4 = -1.453152027;
    const a5 =  1.061405429;
    const p  =  0.3275911;
    let sign = (x < 0) ? -1 : 1;
    x = Math.abs(x);
    const t = 1.0 / (1.0 + p * x);
    // Turns a raw score into a smooth percentage
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    return sign * y;
}

// Percentile Calculator: Figures out what percent of people have a lower number than you!
export function calculatePercentile(stats, value) {
    // Use the error function to map how far they are from average onto a 1-99 percentage
    const percentile = ((1.0 + erf(getZScore(stats, value) / Math.sqrt(2.0))) / 2.0) * 100;
    // Keep it between 1 and 99, since nobody is in the 0th or 100th percentile
    return Math.min(99, Math.max(1, Math.round(percentile)));
}

// Names the overall shape of the face by comparing its length, forehead and jaw to the average
export function getFaceShape(values) {
    const z = key => getZScore(METRICS.find(metric => metric.key === key), values[key]);
    const length = z('face_length');
    const forehead = z('forehead_width');
    const jaw = z('jaw_width');

    if (length > 1) return 'Oblong';
    if (forehead - jaw > 1.2) return 'Heart';
    if (forehead < -0.6 && jaw < -0.6) return 'Diamond';
    if (jaw > 0.6 && length < 0.6) return 'Square';
    if (length < -0.6) return 'Round';
    return 'Oval';
}
