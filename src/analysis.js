// This file does the hard math to calculate facial traits like Symmetry, Eye Tilt, and Face Width!
// Every function takes the face dots and gives back one number. What the numbers mean is in metrics.js

import { getPixelCoords, calculateDistance, getInterpupillaryDistance, normalizeFaceRotation, getAngle } from './geometry.js';

// Helper: the distance between two face dots
function dist(landmarks, a, b, w, h) {
    return calculateDistance(getPixelCoords(landmarks, a, w, h), getPixelCoords(landmarks, b, w, h));
}

// Helper: divides two numbers without ever dividing by zero
function ratio(a, b) {
    return b > 0 ? a / b : 0;
}

// Helper: the upward slant of a pair of features (like both eyes), in degrees
// Math.abs because the left and right side point in opposite directions
// Leaning your head raises one side and lowers the other, so averaging them cancels it out!
function getPairTilt(landmarks, inner1, outer1, inner2, outer2, w, h) {
    const angles = [[inner1, outer1], [inner2, outer2]].map(([innerId, outerId]) => {
        const inner = getPixelCoords(landmarks, innerId, w, h);
        const outer = getPixelCoords(landmarks, outerId, w, h);
        return (Math.atan2(inner[1] - outer[1], Math.abs(outer[0] - inner[0])) * 180) / Math.PI;
    });
    return (angles[0] + angles[1]) / 2;
}

// Helper: the average width of both eyes, corner to corner
function getEyeWidth(landmarks, w, h) {
    return (dist(landmarks, 33, 133, w, h) + dist(landmarks, 362, 263, w, h)) / 2;
}

// ---------- EYES & BROWS ----------

// 1. Eye Tilt (Canthal Tilt): Measures the upward or downward slant of your eyes
export function calculateCanthalTilt(landmarks, w, h) {
    return getPairTilt(landmarks, 133, 33, 362, 263, w, h);
}

// 2. Eye Shape: How open and round the eyes are compared to their width
export function calculateEyeShape(landmarks, w, h) {
    const openness = (dist(landmarks, 159, 145, w, h) + dist(landmarks, 386, 374, w, h)) / 2;
    return ratio(openness, getEyeWidth(landmarks, w, h));
}

// 3. Eye Spacing: How many "eyes" would fit in the gap between your eyes (artists use exactly 1)
export function calculateEyeSpacing(landmarks, w, h) {
    return ratio(dist(landmarks, 133, 362, w, h), getEyeWidth(landmarks, w, h));
}

// 4. Pupil Spacing: The distance between your pupils compared to the width of your face
export function calculatePupilSpacing(landmarks, w, h) {
    return ratio(getInterpupillaryDistance(landmarks, w, h), dist(landmarks, 234, 454, w, h));
}

// 5. Brow Height: The gap between the eyebrow and the middle of the eye, compared to eye width
export function calculateBrowHeight(landmarks, w, h) {
    const gap = (dist(landmarks, 52, 468, w, h) + dist(landmarks, 282, 473, w, h)) / 2;
    return ratio(gap, getEyeWidth(landmarks, w, h));
}

// 6. Brow Tilt: Measures the upward or downward slant of your eyebrows
export function calculateBrowTilt(landmarks, w, h) {
    return getPairTilt(landmarks, 55, 46, 285, 276, w, h);
}

// ---------- NOSE & MIDFACE ----------

// 7. FWHR (Facial Width to Height Ratio): How broad the face is compared to its height
export function calculateFwhr(landmarks, w, h) {
    // Ear-to-ear width divided by brow-to-lip height
    return ratio(dist(landmarks, 234, 454, w, h), dist(landmarks, 168, 0, w, h));
}

// 8. Midface Ratio: The compactness of the face between the eyes and the mouth
export function calculateMidfaceRatio(landmarks, w, h) {
    const lPupil = getPixelCoords(landmarks, 468, w, h);
    const rPupil = getPixelCoords(landmarks, 473, w, h);
    const betweenEyes = [(lPupil[0] + rPupil[0]) / 2, (lPupil[1] + rPupil[1]) / 2];
    const midfaceHeight = calculateDistance(betweenEyes, getPixelCoords(landmarks, 0, w, h)); // Distance from eyes to lip
    return ratio(midfaceHeight, getInterpupillaryDistance(landmarks, w, h));
}

// 9. Nose Width: The nose compared to the gap between your eyes (artists draw them the same width)
export function calculateNoseWidth(landmarks, w, h) {
    return ratio(dist(landmarks, 129, 358, w, h), dist(landmarks, 133, 362, w, h));
}

// 10. Nose Shape: The width of the nose compared to its length
export function calculateNoseShape(landmarks, w, h) {
    return ratio(dist(landmarks, 129, 358, w, h), dist(landmarks, 168, 2, w, h));
}

// ---------- MOUTH & JAW ----------

// 11. Mouth Width: The mouth compared to the nose
export function calculateMouthWidth(landmarks, w, h) {
    return ratio(dist(landmarks, 61, 291, w, h), dist(landmarks, 129, 358, w, h));
}

// 12. Lip Balance: The bottom lip compared to the top lip
export function calculateLipRatio(landmarks, w, h) {
    return ratio(dist(landmarks, 14, 17, w, h), dist(landmarks, 0, 13, w, h));
}

// 13. Chin Length: The chin compared to the space between the nose and the mouth
export function calculateChinRatio(landmarks, w, h) {
    return ratio(dist(landmarks, 17, 152, w, h), dist(landmarks, 2, 0, w, h));
}

// 14. Jaw Width: The jaw compared to the cheekbones
export function calculateJawWidth(landmarks, w, h) {
    return ratio(dist(landmarks, 172, 397, w, h), dist(landmarks, 234, 454, w, h));
}

// 15. Jaw Angle: How sharp the corner of the jaw is, in degrees
export function calculateJawAngle(landmarks, w, h) {
    const left = getAngle(getPixelCoords(landmarks, 234, w, h), getPixelCoords(landmarks, 172, w, h), getPixelCoords(landmarks, 152, w, h));
    const right = getAngle(getPixelCoords(landmarks, 454, w, h), getPixelCoords(landmarks, 397, w, h), getPixelCoords(landmarks, 152, w, h));
    return (left + right) / 2;
}

// ---------- PROPORTIONS ----------

// 16. Face Length: The height of the face compared to its width
export function calculateFaceLength(landmarks, w, h) {
    return ratio(dist(landmarks, 10, 152, w, h), dist(landmarks, 234, 454, w, h));
}

// 17. Forehead Width: The forehead compared to the cheekbones
export function calculateForeheadWidth(landmarks, w, h) {
    return ratio(dist(landmarks, 54, 284, w, h), dist(landmarks, 234, 454, w, h));
}

// 18. Face Balance: Checks if the middle and lower parts of the face are the same height
export function calculateFaceBalance(landmarks, w, h) {
    return ratio(dist(landmarks, 168, 2, w, h), dist(landmarks, 2, 152, w, h)); // 1 is a perfect match
}

// 19. Facial Fifths: Artists split a face into 5 equal strips, each one eye wide. This checks how even yours are
export function calculateFacialFifths(landmarks, w, h) {
    // Only count the sideways distance (along the line of the eyes), because the cheeks sit lower than the eyes
    const angle = (normalizeFaceRotation(landmarks, w, h) * Math.PI) / 180;
    const edges = [234, 33, 133, 362, 263, 454].map(id => {
        const [x, y] = getPixelCoords(landmarks, id, w, h);
        return x * Math.cos(angle) + y * Math.sin(angle);
    });
    const strips = edges.slice(1).map((edge, i) => Math.abs(edge - edges[i]));
    const average = strips.reduce((a, b) => a + b, 0) / strips.length;
    if (average === 0) return 0;
    const unevenness = strips.reduce((sum, strip) => sum + Math.abs(strip - average), 0) / strips.length / average;
    return Math.max(0, 100 * (1 - unevenness));
}

// 20. Golden Ratio (1.618): The "divine proportion" found in nature and art
// Checks four parts of the face against 1.618 and averages how close they are
export function calculateGoldenRatio(landmarks, w, h) {
    const parts = [
        calculateFaceLength(landmarks, w, h), // Face height / face width
        calculateMouthWidth(landmarks, w, h), // Mouth width / nose width
        calculateLipRatio(landmarks, w, h), // Bottom lip / top lip
        ratio(dist(landmarks, 2, 152, w, h), dist(landmarks, 0, 152, w, h)) // Nose to chin / lip to chin
    ];
    const deviation = parts.reduce((sum, part) => sum + Math.abs(part - 1.618) / 1.618, 0) / parts.length;
    return Math.max(0, 100 * (1 - deviation));
}

// ---------- SYMMETRY ----------

// 21. Facial Symmetry: How identical the left side is to the right side
export function calculateFacialSymmetry(landmarks, w, h) {
    // We check Pairs of points: [Outer Eyes], [Inner Eyes], [Cheeks], [Mouth corners], [Jaw]
    const pairs = [[33, 263], [133, 362], [234, 454], [61, 291], [58, 288]];
    const top = getPixelCoords(landmarks, 168, w, h); // Forehead
    const bottom = getPixelCoords(landmarks, 152, w, h); // Chin

    // Draw an invisible line down the center of the face
    const axisVec = [bottom[0] - top[0], bottom[1] - top[1]];
    const axisLen = Math.hypot(axisVec[0], axisVec[1]);
    if (axisLen === 0) return 0;
    const axisUnit = [axisVec[0] / axisLen, axisVec[1] / axisLen];

    let scores = [];
    for (const [lId, rId] of pairs) {
        // Find how far the left point and right point are from the center line
        const lPt = getPixelCoords(landmarks, lId, w, h);
        const rPt = getPixelCoords(landmarks, rId, w, h);
        const lVec = [lPt[0] - top[0], lPt[1] - top[1]];
        const rVec = [rPt[0] - top[0], rPt[1] - top[1]];

        const lProj = (lVec[0] * axisUnit[0]) + (lVec[1] * axisUnit[1]);
        const rProj = (rVec[0] * axisUnit[0]) + (rVec[1] * axisUnit[1]);

        const lDist = Math.hypot(lVec[0] - lProj * axisUnit[0], lVec[1] - lProj * axisUnit[1]);
        const rDist = Math.hypot(rVec[0] - rProj * axisUnit[0], rVec[1] - rProj * axisUnit[1]);

        // Calculate the percentage difference. 100% means perfectly mirrored!
        const denom = (lDist + rDist) / 2;
        if (denom > 0) {
            const diff = Math.abs(lDist - rDist) / denom;
            scores.push(Math.max(0, 1 - diff));
        }
    }

    if (scores.length === 0) return 0;
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    return mean * 100;
}

// 22. Eye Match: How close your two eyes are in size
export function calculateEyeMatch(landmarks, w, h) {
    const left = dist(landmarks, 33, 133, w, h) * dist(landmarks, 159, 145, w, h);
    const right = dist(landmarks, 362, 263, w, h) * dist(landmarks, 386, 374, w, h);
    return 100 * ratio(Math.min(left, right), Math.max(left, right));
}

// 23. Mouth Level: How many degrees the mouth is off from being parallel to the eyes (0 is perfectly level)
export function calculateMouthLevel(landmarks, w, h) {
    const lMouth = getPixelCoords(landmarks, 61, w, h);
    const rMouth = getPixelCoords(landmarks, 291, w, h);
    const mouthAngle = (Math.atan2(rMouth[1] - lMouth[1], rMouth[0] - lMouth[0]) * 180) / Math.PI;
    return Math.abs(mouthAngle - normalizeFaceRotation(landmarks, w, h));
}

// ---------- THE EXTRA ONES ----------

// Helper: the average length of the same line on both sides of the face
function pairDist(landmarks, [a, b], [c, d], w, h) {
    return (dist(landmarks, a, b, w, h) + dist(landmarks, c, d, w, h)) / 2;
}

// Helper: the angle at a corner dot, using dot numbers instead of pixels
function angleAt(landmarks, a, corner, b, w, h) {
    return getAngle(getPixelCoords(landmarks, a, w, h), getPixelCoords(landmarks, corner, w, h), getPixelCoords(landmarks, b, w, h));
}

// 24. Nose Center: How far the nose tip is from the middle of your eyes and chin, as a % of face width (0 is dead center)
export function calculateNoseCenter(landmarks, w, h) {
    const lEye = getPixelCoords(landmarks, 133, w, h);
    const rEye = getPixelCoords(landmarks, 362, w, h);
    const top = [(lEye[0] + rEye[0]) / 2, (lEye[1] + rEye[1]) / 2];
    const chin = getPixelCoords(landmarks, 152, w, h);
    const nose = getPixelCoords(landmarks, 1, w, h);
    // The "cross product" gives us the distance from a dot to a line
    const cross = (chin[0] - top[0]) * (nose[1] - top[1]) - (chin[1] - top[1]) * (nose[0] - top[0]);
    return 100 * ratio(Math.abs(cross) / (calculateDistance(top, chin) || 1), dist(landmarks, 234, 454, w, h));
}

// 25. Jaw Match: How close the left and right side of the jaw are in length
export function calculateJawMatch(landmarks, w, h) {
    const left = dist(landmarks, 172, 152, w, h);
    const right = dist(landmarks, 397, 152, w, h);
    return 100 * ratio(Math.min(left, right), Math.max(left, right));
}

// 26. Brow Level: How many degrees the eyebrows are off from being parallel to the eyes (0 is perfectly level)
export function calculateBrowLevel(landmarks, w, h) {
    const lBrow = getPixelCoords(landmarks, 105, w, h);
    const rBrow = getPixelCoords(landmarks, 334, w, h);
    const browAngle = (Math.atan2(rBrow[1] - lBrow[1], rBrow[0] - lBrow[0]) * 180) / Math.PI;
    return Math.abs(browAngle - normalizeFaceRotation(landmarks, w, h));
}

// 27. Facial Thirds: Forehead to brow, brow to nose, and nose to chin. This checks how even they are
export function calculateFacialThirds(landmarks, w, h) {
    const thirds = [dist(landmarks, 10, 9, w, h), dist(landmarks, 9, 2, w, h), dist(landmarks, 2, 152, w, h)];
    const average = thirds.reduce((a, b) => a + b, 0) / 3;
    if (average === 0) return 0;
    const unevenness = thirds.reduce((sum, third) => sum + Math.abs(third - average), 0) / 3 / average;
    return Math.max(0, 100 * (1 - unevenness));
}

// 28. Lower Third: How much of the face is below the nose
export function calculateLowerThird(landmarks, w, h) {
    return 100 * ratio(dist(landmarks, 2, 152, w, h), dist(landmarks, 10, 152, w, h));
}

// 29. Face Taper: The jaw compared to the forehead
export function calculateFaceTaper(landmarks, w, h) {
    return ratio(dist(landmarks, 172, 397, w, h), dist(landmarks, 54, 284, w, h));
}

// 30. Eye Size: The width of one eye compared to the width of the face
export function calculateEyeSize(landmarks, w, h) {
    return 100 * ratio(getEyeWidth(landmarks, w, h), dist(landmarks, 234, 454, w, h));
}

// 31. Brow Length: The eyebrow compared to the eye under it
export function calculateBrowLength(landmarks, w, h) {
    return ratio(pairDist(landmarks, [55, 46], [285, 276], w, h), getEyeWidth(landmarks, w, h));
}

// 32. Eye-Mouth Angle: The "V" you get by connecting both pupils to the middle of the lips
export function calculateEyeMouthAngle(landmarks, w, h) {
    return angleAt(landmarks, 468, 13, 473, w, h);
}

// 33. Nose Length: How much of the face is nose
export function calculateNoseLength(landmarks, w, h) {
    return 100 * ratio(dist(landmarks, 168, 2, w, h), dist(landmarks, 10, 152, w, h));
}

// 34. Eye-Nose Angle: The "V" you get by connecting both outer eye corners to the bottom of the nose
export function calculateEyeNoseAngle(landmarks, w, h) {
    return angleAt(landmarks, 33, 2, 263, w, h);
}

// 35. Philtrum: The space between the nose and the top lip, compared to the whole face
export function calculatePhiltrum(landmarks, w, h) {
    return 100 * ratio(dist(landmarks, 2, 0, w, h), dist(landmarks, 10, 152, w, h));
}

// 36. Lip Fullness: Both lips together compared to the width of the mouth
export function calculateLipFullness(landmarks, w, h) {
    // Adding the two lips separately, so an open mouth doesn't count as big lips
    return ratio(dist(landmarks, 0, 13, w, h) + dist(landmarks, 14, 17, w, h), dist(landmarks, 61, 291, w, h));
}

// 37. Mouth to Eyes: The mouth compared to the distance between your pupils
export function calculateMouthToEyes(landmarks, w, h) {
    return ratio(dist(landmarks, 61, 291, w, h), getInterpupillaryDistance(landmarks, w, h));
}

// 38. Chin Width: The bottom of the chin compared to the cheekbones
export function calculateChinWidth(landmarks, w, h) {
    return ratio(dist(landmarks, 149, 378, w, h), dist(landmarks, 234, 454, w, h));
}

// 39. Chin Angle: How pointy the bottom of the face is, in degrees
export function calculateChinAngle(landmarks, w, h) {
    return angleAt(landmarks, 172, 152, 397, w, h);
}

// ---------- PHOTO QUALITY ----------

// Finds out if the head is turned left or right. 0 is straight at the camera, 1 is fully sideways
export function getHeadTurn(landmarks, w, h) {
    const left = dist(landmarks, 1, 234, w, h);
    const right = dist(landmarks, 1, 454, w, h);
    return ratio(Math.abs(left - right), left + right);
}

// Checks if the user is too close, too far, or looking away
export function assessPhotoQuality(landmarks, w, h) {
    const warnings = [];
    const faceWidthRatio = dist(landmarks, 234, 454, w, h) / w;

    // Check if they are turning or tilting their head too much (this one matters the most, so it goes first)
    if (getHeadTurn(landmarks, w, h) > 0.12) warnings.push("Look straight at the camera");
    if (Math.abs(normalizeFaceRotation(landmarks, w, h)) > 10) warnings.push("Keep your head level");

    // Tell them to move closer or further for the most accurate scan
    if (faceWidthRatio < 0.15) warnings.push("Move closer");
    else if (faceWidthRatio > 0.70) warnings.push("Too close");

    // Check if their head is in the middle of the screen
    if (Math.abs(landmarks[1].x - 0.5) > 0.2) warnings.push("Center your face");

    return warnings;
}
