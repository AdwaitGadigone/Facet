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
    { key: 'nose_center', group: 'symmetry', label: 'Nose Center', unit: '%', calculate: math.calculateNoseCenter, mean: 1.2, std: 0.76, min: 0, max: 4, best: 'low', words: ['CENTERED', 'SLIGHTLY OFF', 'OFF CENTER'], more: 'Further off center', about: 'How far the tip of your nose is from the middle line of your face. 0 is dead center.', lines: [[168, 1], [1, 152]] },
    { key: 'jaw_match', group: 'symmetry', label: 'Jaw Match', unit: '%', calculate: math.calculateJawMatch, mean: 94.4, std: 3.4, min: 80, max: 100, best: 'high', words: ['UNEVEN', 'EVEN', 'VERY EVEN'], more: 'More even', about: 'How close the left and right side of your jaw are in length.', lines: [[172, 152], [397, 152]] },
    { key: 'brow_level', group: 'symmetry', label: 'Brow Level', unit: '°', calculate: math.calculateBrowLevel, mean: 0.86, std: 0.73, min: 0, max: 4, best: 'low', words: ['LEVEL', 'SLIGHT TILT', 'TILTED'], more: 'More tilted', about: 'How far your eyebrows are from being parallel to your eyes. 0 is perfectly level.', lines: [[105, 334], [33, 263]] },

    // Proportions
    { key: 'golden_ratio', group: 'proportions', label: 'Golden Ratio', unit: '%', calculate: math.calculateGoldenRatio, mean: 76.8, std: 4.7, min: 55, max: 100, best: 'high', words: ['FAR', 'CLOSE', 'VERY CLOSE'], more: 'Closer', about: 'How close four parts of your face are to 1.618, the ratio artists have used for centuries.', lines: [[10, 152], [234, 454], [61, 291], [129, 358]] },
    { key: 'facial_fifths', group: 'proportions', label: 'Facial Fifths', unit: '%', calculate: math.calculateFacialFifths, mean: 87.8, std: 3, min: 72, max: 100, best: 'high', words: ['UNEVEN', 'EVEN', 'VERY EVEN'], more: 'More even', about: 'Artists split a face into five equal strips, each one eye wide. This is how even yours are.', lines: [[234, 33], [33, 133], [133, 362], [362, 263], [263, 454]] },
    { key: 'face_balance', group: 'proportions', label: 'Face Balance', unit: '', calculate: math.calculateFaceBalance, mean: 0.71, std: 0.086, min: 0.4, max: 1.05, best: 'middle', words: ['LONGER LOWER', 'BALANCED', 'LONGER MIDDLE'], more: 'Longer in the middle', about: 'The middle of your face (brow to nose) compared to the lower part (nose to chin).', lines: [[168, 2], [2, 152]] },
    { key: 'face_length', group: 'proportions', label: 'Face Length', unit: '', calculate: math.calculateFaceLength, mean: 1.183, std: 0.057, min: 0.98, max: 1.4, best: 'middle', words: ['SHORT', 'BALANCED', 'LONG'], more: 'Longer', about: 'How tall your face is compared to how wide it is.', lines: [[10, 152], [234, 454]] },
    { key: 'forehead_width', group: 'proportions', label: 'Forehead Width', unit: '', calculate: math.calculateForeheadWidth, mean: 0.845, std: 0.021, min: 0.76, max: 0.93, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your forehead compared to your cheekbones.', lines: [[54, 284], [234, 454]] },
    { key: 'facial_thirds', group: 'proportions', label: 'Facial Thirds', unit: '%', calculate: math.calculateFacialThirds, mean: 72.5, std: 3.6, min: 60, max: 86, best: 'high', words: ['UNEVEN', 'EVEN', 'VERY EVEN'], more: 'More even', about: 'Artists split a face into three: forehead, brow to nose, and nose to chin. We can\'t see your hairline, so the top one always comes out short.', lines: [[10, 9], [9, 2], [2, 152]] },
    { key: 'lower_third', group: 'proportions', label: 'Lower Third', unit: '%', calculate: math.calculateLowerThird, mean: 41.9, std: 3.15, min: 32, max: 53, best: 'middle', words: ['SHORT', 'BALANCED', 'LONG'], more: 'Longer', about: 'How much of your face is below your nose. Opening your mouth makes it longer!', lines: [[2, 152], [10, 2]] },
    { key: 'face_taper', group: 'proportions', label: 'Face Taper', unit: '', calculate: math.calculateFaceTaper, mean: 0.952, std: 0.041, min: 0.8, max: 1.1, best: 'middle', words: ['WIDER TOP', 'BALANCED', 'WIDER JAW'], more: 'Wider at the jaw', about: 'Your jaw compared to your forehead. 1 means they are the same width.', lines: [[172, 397], [54, 284]] },

    // Eyes & Brows
    { key: 'canthal_tilt', group: 'eyes', label: 'Eye Tilt', unit: '°', calculate: math.calculateCanthalTilt, mean: 2.6, std: 2.7, min: -8, max: 13, best: 'middle', words: ['DOWNTURNED', 'BALANCED', 'UPTURNED'], more: 'More upturned', about: 'The angle from the inner to the outer corner of your eyes, also called canthal tilt.', lines: [[133, 33], [362, 263]] },
    { key: 'eye_shape', group: 'eyes', label: 'Eye Shape', unit: '', calculate: math.calculateEyeShape, mean: 0.29, std: 0.071, min: 0.05, max: 0.55, best: 'middle', words: ['NARROW', 'ALMOND', 'ROUND'], more: 'Rounder', about: 'How open your eyes are compared to how wide they are.', lines: [[33, 133], [159, 145], [362, 263], [386, 374]] },
    { key: 'eye_spacing', group: 'eyes', label: 'Eye Spacing', unit: '', calculate: math.calculateEyeSpacing, mean: 1.32, std: 0.096, min: 1, max: 1.7, best: 'middle', words: ['CLOSE SET', 'BALANCED', 'WIDE SET'], more: 'Wider set', about: 'The gap between your eyes compared to the width of one eye.', lines: [[133, 362], [33, 133], [362, 263]] },
    { key: 'pupil_spacing', group: 'eyes', label: 'Pupil Spacing', unit: '', calculate: math.calculatePupilSpacing, mean: 0.449, std: 0.025, min: 0.35, max: 0.55, best: 'middle', words: ['CLOSE', 'BALANCED', 'WIDE'], more: 'Wider', about: 'The distance between your pupils compared to the width of your face.', lines: [[468, 473], [234, 454]] },
    { key: 'brow_height', group: 'eyes', label: 'Brow Height', unit: '', calculate: math.calculateBrowHeight, mean: 0.68, std: 0.119, min: 0.3, max: 1.1, best: 'middle', words: ['LOW', 'BALANCED', 'HIGH'], more: 'Higher', about: 'How far your eyebrows sit above your eyes.', lines: [[52, 468], [282, 473]] },
    { key: 'brow_tilt', group: 'eyes', label: 'Brow Tilt', unit: '°', calculate: math.calculateBrowTilt, mean: -1.3, std: 3.3, min: -13, max: 11, best: 'middle', words: ['DOWNWARD', 'STRAIGHT', 'UPWARD'], more: 'More upward', about: 'The angle from the inner to the outer end of your eyebrows.', lines: [[55, 46], [285, 276]] },
    { key: 'eye_size', group: 'eyes', label: 'Eye Size', unit: '%', calculate: math.calculateEyeSize, mean: 18.9, std: 0.93, min: 15.5, max: 22.5, best: 'middle', words: ['SMALL', 'BALANCED', 'LARGE'], more: 'Larger', about: 'The width of one eye compared to the width of your face. Artists draw it as 20%.', lines: [[33, 133], [362, 263], [234, 454]] },
    { key: 'brow_length', group: 'eyes', label: 'Brow Length', unit: '', calculate: math.calculateBrowLength, mean: 1.53, std: 0.052, min: 1.33, max: 1.73, best: 'middle', words: ['SHORT', 'BALANCED', 'LONG'], more: 'Longer', about: 'Your eyebrow compared to the eye under it.', lines: [[55, 46], [285, 276], [33, 133], [362, 263]] },
    { key: 'eye_mouth_angle', group: 'eyes', label: 'Eye-Mouth Angle', unit: '°', calculate: math.calculateEyeMouthAngle, mean: 51.6, std: 4.5, min: 36, max: 68, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'The V you get by connecting your pupils to the middle of your lips, also called the EME angle.', lines: [[468, 13], [473, 13]] },

    // Nose & Midface
    { key: 'fwhr', group: 'midface', label: 'Face Width (FWHR)', unit: '', calculate: math.calculateFwhr, mean: 2.25, std: 0.184, min: 1.6, max: 2.9, best: 'middle', words: ['NARROW', 'AVERAGE', 'BROAD'], more: 'Broader', about: 'The width of your face compared to the height between your brow and your top lip.', lines: [[234, 454], [168, 0]] },
    { key: 'midface_ratio', group: 'midface', label: 'Midface Ratio', unit: '', calculate: math.calculateMidfaceRatio, mean: 0.96, std: 0.106, min: 0.6, max: 1.35, best: 'middle', words: ['COMPACT', 'BALANCED', 'LONG'], more: 'Longer', about: 'The distance from your eyes to your lips compared to the distance between your pupils.', lines: [[468, 473], [168, 0]] },
    { key: 'nose_width', group: 'midface', label: 'Nose Width', unit: '', calculate: math.calculateNoseWidth, mean: 1.23, std: 0.095, min: 0.9, max: 1.6, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your nose compared to the gap between your eyes.', lines: [[129, 358], [133, 362]] },
    { key: 'nose_shape', group: 'midface', label: 'Nose Shape', unit: '', calculate: math.calculateNoseShape, mean: 0.88, std: 0.095, min: 0.55, max: 1.25, best: 'middle', words: ['LONG', 'BALANCED', 'SHORT'], more: 'Shorter', about: 'How wide your nose is compared to how long it is.', lines: [[129, 358], [168, 2]] },
    { key: 'nose_length', group: 'midface', label: 'Nose Length', unit: '%', calculate: math.calculateNoseLength, mean: 29.5, std: 1.6, min: 24, max: 35, best: 'middle', words: ['SHORT', 'BALANCED', 'LONG'], more: 'Longer', about: 'How much of your face height is nose.', lines: [[168, 2], [10, 152]] },
    { key: 'eye_nose_angle', group: 'midface', label: 'Eye-Nose Angle', unit: '°', calculate: math.calculateEyeNoseAngle, mean: 88.6, std: 6.6, min: 66, max: 112, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'The V you get by connecting the outer corners of your eyes to the bottom of your nose.', lines: [[33, 2], [263, 2]] },
    { key: 'philtrum', group: 'midface', label: 'Philtrum', unit: '%', calculate: math.calculatePhiltrum, mean: 8.5, std: 1.9, min: 2.5, max: 15, best: 'middle', words: ['SHORT', 'BALANCED', 'LONG'], more: 'Longer', about: 'The space between your nose and your top lip, compared to your whole face.', lines: [[2, 0]] },

    // Mouth & Jaw
    { key: 'mouth_width', group: 'jaw', label: 'Mouth Width', unit: '', calculate: math.calculateMouthWidth, mean: 1.24, std: 0.132, min: 0.8, max: 1.75, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your mouth compared to your nose. Smiling makes it wider!', lines: [[61, 291], [129, 358]] },
    { key: 'lip_ratio', group: 'jaw', label: 'Lip Balance', unit: '', calculate: math.calculateLipRatio, mean: 1.77, std: 0.417, min: 0.5, max: 3.4, best: 'middle', words: ['FULLER TOP', 'BALANCED', 'FULLER BOTTOM'], more: 'Fuller on the bottom', about: 'How thick your bottom lip is compared to your top lip.', lines: [[0, 13], [14, 17]] },
    { key: 'chin_ratio', group: 'jaw', label: 'Chin Length', unit: '', calculate: math.calculateChinRatio, mean: 2.51, std: 0.669, min: 0.8, max: 5, best: 'middle', words: ['SHORT', 'BALANCED', 'LONG'], more: 'Longer', about: 'Your chin compared to the space between your nose and your lips.', lines: [[17, 152], [2, 0]] },
    { key: 'jaw_width', group: 'jaw', label: 'Jaw Width', unit: '', calculate: math.calculateJawWidth, mean: 0.804, std: 0.021, min: 0.72, max: 0.89, best: 'middle', words: ['TAPERED', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your jaw compared to your cheekbones.', lines: [[172, 397], [234, 454]] },
    { key: 'jaw_angle', group: 'jaw', label: 'Jaw Angle', unit: '°', calculate: math.calculateJawAngle, mean: 134.5, std: 4, min: 118, max: 151, best: 'middle', words: ['SHARP', 'BALANCED', 'SOFT'], more: 'Softer', about: 'The angle at the corner of your jaw. Smaller means a sharper corner.', lines: [[234, 172], [172, 152], [454, 397], [397, 152]] },
    { key: 'lip_fullness', group: 'jaw', label: 'Lip Fullness', unit: '', calculate: math.calculateLipFullness, mean: 0.27, std: 0.075, min: 0.05, max: 0.52, best: 'middle', words: ['THIN', 'BALANCED', 'FULL'], more: 'Fuller', about: 'Both of your lips together compared to the width of your mouth.', lines: [[0, 13], [14, 17], [61, 291]] },
    { key: 'mouth_to_eyes', group: 'jaw', label: 'Mouth to Eyes', unit: '', calculate: math.calculateMouthToEyes, mean: 0.854, std: 0.135, min: 0.45, max: 1.3, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'Your mouth compared to the distance between your pupils.', lines: [[61, 291], [468, 473]] },
    { key: 'chin_width', group: 'jaw', label: 'Chin Width', unit: '', calculate: math.calculateChinWidth, mean: 0.454, std: 0.023, min: 0.37, max: 0.54, best: 'middle', words: ['NARROW', 'BALANCED', 'WIDE'], more: 'Wider', about: 'The bottom of your chin compared to your cheekbones.', lines: [[149, 378], [234, 454]] },
    { key: 'chin_angle', group: 'jaw', label: 'Chin Angle', unit: '°', calculate: math.calculateChinAngle, mean: 116.7, std: 7.5, min: 94, max: 140, best: 'middle', words: ['POINTED', 'BALANCED', 'FLAT'], more: 'Flatter', about: 'How pointy the bottom of your face is, from one corner of your jaw to the other.', lines: [[172, 152], [152, 397]] }
];

// The overall score's own average and spread, from the same 1,397 photos
export const OVERALL_STATS = { mean: 80.4, std: 6.9 };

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

// The eight face shapes! Each one says how a typical face of that shape is different from the average,
// in "Standard Deviations". For example a diamond face has a narrow forehead, a narrow jaw and a narrow chin.
export const FACE_SHAPES = {
    Oval: { why: 'a bit longer than wide, with a soft jaw', face_length: 0.4, forehead_width: 0.3, jaw_width: -0.2, chin_width: -0.1, jaw_angle: 0.3 },
    Round: { why: 'about as long as it is wide, with a soft jaw', face_length: -1.3, forehead_width: -0.1, jaw_width: 0, chin_width: 0, jaw_angle: 0 },
    Square: { why: 'a wide jaw with sharp corners', face_length: -0.6, forehead_width: -0.2, jaw_width: 1.2, chin_width: 1, jaw_angle: -1.3 },
    Rectangle: { why: 'long, with a wide jaw', face_length: 1.1, forehead_width: 0, jaw_width: 0.9, chin_width: 0.8, jaw_angle: -0.2 },
    Oblong: { why: 'clearly longer than it is wide', face_length: 1.7, forehead_width: 0.4, jaw_width: -0.5, chin_width: -0.3, jaw_angle: 1 },
    Heart: { why: 'a wide forehead that narrows down to the chin', face_length: 0, forehead_width: 1.2, jaw_width: -1.1, chin_width: -1, jaw_angle: 0.6 },
    Diamond: { why: 'the cheekbones are the widest part, with a narrow forehead and chin', face_length: 0.1, forehead_width: -0.9, jaw_width: -0.7, chin_width: -1, jaw_angle: 0 },
    Triangle: { why: 'a jaw that is wide next to the forehead', face_length: -0.1, forehead_width: -1.3, jaw_width: 1, chin_width: 0.6, jaw_angle: -0.7 }
};

// Compares the face to all eight shapes. Gives back the closest one first, and all the percentages add up to 100
export function getFaceShapes(values) {
    const matches = Object.entries(FACE_SHAPES).map(([name, { why, ...typical }]) => {
        // How far away this face is from the typical one (smaller means a better match)
        const distance = Object.entries(typical).reduce((sum, [key, target]) => {
            return sum + (getZScore(METRICS.find(metric => metric.key === key), values[key]) - target) ** 2;
        }, 0);
        return { name, why, distance };
    });
    // Comparing to the closest one first, or faces that are far from everything would divide by zero
    const closest = Math.min(...matches.map(match => match.distance));
    matches.forEach(match => { match.closeness = Math.exp((closest - match.distance) / 2); });
    const total = matches.reduce((sum, match) => sum + match.closeness, 0);
    return matches
        .map(({ name, why, closeness }) => ({ name, why, percent: (100 * closeness) / total }))
        .sort((a, b) => b.percent - a.percent);
}
