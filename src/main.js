import '../style.css'; // Load our website's visual styles
import { inject } from '@vercel/analytics'; // Load Vercel traffic tracking

inject(); // Start tracking visitors behind the scenes

import { assessPhotoQuality, getHeadTurn } from './analysis.js';
import { METRICS, GROUPS, OVERALL_STATS, measureFace, getScore, getOverall, getRating, getStrongest, getFaceShapes, FACE_SHAPES, calculatePercentile } from './metrics.js';
import { getPixelCoords } from './geometry.js';
import { saveCard } from './card.js';

// Grab the HTML elements where the webcam and drawing board (canvas) live
const videoElement = document.getElementById('webcam-video');
const canvasElement = document.getElementById('output-canvas');
const canvasCtx = canvasElement.getContext('2d');

// The rest of the elements we keep updating
const loading = document.getElementById('loading');
const results = document.getElementById('results');
const scanBtn = document.getElementById('scan-btn');
const photoBtn = document.getElementById('photo-btn');
const photoInput = document.getElementById('photo-input');
const hideBtn = document.getElementById('hide-btn');
const saveBtn = document.getElementById('save-btn');
const overlay = document.getElementById('scan-overlay');
const qualityMsg = document.getElementById('quality-msg');
const metricInfo = document.getElementById('metric-info');

// Variables to keep track of the 10-second scan process
let isScanning = false;
let scanStartTime = 0;
let scanDuration = 10000; // 10,000 milliseconds = 10 seconds
let scanBuffer = []; // Every good frame's measurements
let finalResults = null;

// Everything else we need to remember
let recentFrames = []; // The last few frames, used to stop the live numbers from jittering
let lastLandmarks = null; // The newest face dots, used to draw the card
let lastSize = [640, 480];
let photo = null; // The picture they picked, or null when we're using the webcam
let hideVideo = false;
let selectedMetric = null; // The card they tapped on

// This function runs EVERY TIME a new frame from the webcam is completely analyzed (approx 30 times a second)!
function onResults(faceResults) {
    // Make sure the drawing canvas is the exact same size as the webcam video so lines don't get misaligned
    canvasElement.width = photo ? photo.width : videoElement.videoWidth || 640;
    canvasElement.height = photo ? photo.height : videoElement.videoHeight || 480;
    const w = canvasElement.width;
    const h = canvasElement.height;

    canvasCtx.clearRect(0, 0, w, h); // Wipe the previous frame's drawings
    if (photo && !hideVideo) canvasCtx.drawImage(photo, 0, 0, w, h);

    let values = null;
    let warnings = [];

    // If the AI actually detects a face in the camera...
    if (faceResults.multiFaceLandmarks && faceResults.multiFaceLandmarks.length > 0) {
        const landmarks = faceResults.multiFaceLandmarks[0]; // Grab the 478 dots on the first face

        // Draw the silver spiderweb dot-mesh over the entire face (brighter when the video is hidden)
        const lineWidth = Math.max(1, w / 900);
        window.drawConnectors(canvasCtx, landmarks, window.FACEMESH_TESSELATION, { color: hideVideo ? '#00ff8866' : '#C0C0C070', lineWidth });

        // Draw our custom neon geometric hacker lines
        drawVisualGuides(canvasCtx, landmarks, w, h);

        // Calculate all their facial statistics
        values = measureFace(landmarks, w, h);

        // Check if their angle or distance is bad
        warnings = assessPhotoQuality(landmarks, w, h);

        // Once a result is locked, keep the dots from the scan so the saved card matches it
        if (!finalResults) {
            lastLandmarks = landmarks;
            lastSize = [w, h];
        }

        // While scanning, only save frames where they're looking at the camera
        if (isScanning && getHeadTurn(landmarks, w, h) < 0.12) scanBuffer.push(values);
    }

    // Update the numbers and text on the screen
    updateScan();
    updateUI(values, warnings);
}

// Function to draw the cool tech lines on top of the face
function drawVisualGuides(ctx, landmarks, w, h) {
    const drawLines = (lines, color, width) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width * Math.max(1, w / 900);
        lines.forEach(([a, b]) => {
            ctx.beginPath();
            ctx.moveTo(...getPixelCoords(landmarks, a, w, h));
            ctx.lineTo(...getPixelCoords(landmarks, b, w, h));
            ctx.stroke();
        });
    };

    // If they tapped a card, only show the lines for that measurement
    if (selectedMetric) {
        drawLines(selectedMetric.lines, '#00ff88', 3);
        return;
    }

    drawLines([[234, 454], [168, 0]], '#00ffff', 2); // Cyan lines for Face Width and Height
    drawLines([[133, 33], [362, 263]], '#0064ff', 2); // Blue lines for the Eye Tilts
    drawLines([[2, 152]], '#32ff32', 2); // Green line for the Center
}

// Set up Google's MediaPipe AI model (loaded directly from the internet so it doesn't crash)
const faceMesh = new window.FaceMesh({locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/${file}`;
}});

// Configure the AI settings
faceMesh.setOptions({
    maxNumFaces: 1, // Only track 1 person at a time
    refineLandmarks: true, // Needed for accurate pupil/eye tracking
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});

// Tell the AI to run `onResults` whenever it is done processing a frame
faceMesh.onResults(onResults);

// --- Custom Webcam Engine ---
let lastVideoTime = -1;
let sending = null; // The frame the AI is working on right now
// This creates an infinite loop that constantly pushes the webcam video to the AI
async function processVideo() {
    if (!photo && videoElement.readyState >= 2) { // If video is actually loaded
        if (videoElement.currentTime !== lastVideoTime) { // If it's a new frame
            lastVideoTime = videoElement.currentTime;
            sending = faceMesh.send({ image: videoElement }); // Send frame to AI
            await sending;
        }
    }
    requestAnimationFrame(processVideo); // Loop again as fast as the screen can refresh
}

// Start the webcam! { video: true } ensures it works on all devices without crashing on weird laptop sizes.
async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoElement.srcObject = stream;
        videoElement.onloadedmetadata = () => {
            videoElement.play(); // Turn on the video
            requestAnimationFrame(processVideo); // Start the infinite loop
        };
    } catch (err) { // If they reject the camera or don't have one
        console.error("Camera error:", err);
        if (photo) return;
        loading.innerText = "We can't see your camera. Allow it in your browser and refresh, or press USE A PHOTO.";
        scanBtn.disabled = true;
    }
}

// --- Photo Mode ---

// Runs the AI on a picture instead of the webcam. The picture never leaves the computer!
async function analyzePhoto(file) {
    let picture;
    try {
        picture = await createImageBitmap(file);
    } catch {
        qualityMsg.innerText = "⚠ That file isn't a picture we can open";
        qualityMsg.className = 'quality-msg warn';
        return;
    }

    // Shrink huge phone pictures so they don't slow everything down
    const scale = Math.min(1, 1280 / Math.max(picture.width, picture.height));
    const smaller = document.createElement('canvas');
    smaller.width = Math.round(picture.width * scale);
    smaller.height = Math.round(picture.height * scale);
    smaller.getContext('2d').drawImage(picture, 0, 0, smaller.width, smaller.height);

    photo = smaller; // This also pauses the webcam loop
    document.body.classList.add('photo-mode');
    photoBtn.innerText = 'BACK TO CAMERA';
    loading.innerText = 'Looking for a face...';

    await sending; // Let the last webcam frame finish first
    startOver(); // Then forget everything from the webcam
    faceMesh.reset();
    await faceMesh.send({ image: photo });
    if (recentFrames.length > 0) lockResults(recentFrames);
    else loading.innerText = "Couldn't find a face in that photo. Try one where you're looking at the camera.";
}

function backToCamera() {
    photo = null;
    startOver();
    document.body.classList.remove('photo-mode');
    photoBtn.innerText = 'USE A PHOTO';
    loading.innerText = videoElement.srcObject ? 'No face detected' : "We can't see your camera. Allow it in your browser and refresh, or press USE A PHOTO.";
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    faceMesh.reset();
    updateUI(null, []);
}

// --- Scan Controller ---

// Helper function to find the "median" (middle) value of an array of numbers
function getMedian(arr) {
    if (arr.length === 0) return 0;
    const s = [...arr].sort((a,b) => a - b);
    return s[Math.floor(s.length/2)];
}

// Turns a pile of frames into one set of measurements, using the middle value of each
function combineFrames(frames) {
    const combined = {};
    METRICS.forEach(({ key }) => { combined[key] = getMedian(frames.map(frame => frame[key])); });
    return combined;
}

// Clears everything for a new scan or a new photo
function startOver() {
    isScanning = false;
    scanBuffer = [];
    recentFrames = [];
    finalResults = null;
    lastLandmarks = null;
    overlay.style.display = 'none';
    scanBtn.innerText = "START 10s SCAN";
    scanBtn.classList.remove('active');
}

// Freezes the numbers on the screen
function lockResults(frames) {
    finalResults = combineFrames(frames);
    scanBtn.innerText = "SCAN AGAIN";
    updateUI(finalResults, []);
}

// Moves the scan forward and finishes it when the 10 seconds are up
function updateScan() {
    if (!isScanning) return;
    const elapsed = Date.now() - scanStartTime;
    const progress = Math.min(100, Math.floor((elapsed / scanDuration) * 100)); // Calculate 0-100%
    scanBtn.innerText = `SCANNING ${progress}%`;
    if (elapsed < scanDuration) return;

    // Time's up!
    isScanning = false;
    overlay.style.display = 'none';
    scanBtn.classList.remove('active');
    scanBtn.innerText = "START 10s SCAN";

    // Take the middle value of all the frames to get the most accurate, jitter-free results!
    // If we barely saw a face the whole time, don't lock in a bad result
    if (scanBuffer.length >= 10) lockResults(scanBuffer);
    else showMessage("Couldn't get a good look. Face the camera and try again.");
}

// --- User Interface Controller ---

let messageUntil = 0;
// Shows a message under the buttons for a few seconds
function showMessage(text) {
    messageUntil = Date.now() + 5000;
    qualityMsg.innerText = "⚠ " + text;
    qualityMsg.className = 'quality-msg warn';
}

// Where a number sits on its little bar, from 0% to 100%
function getBarPosition(metric, value) {
    return Math.min(100, Math.max(0, ((value - metric.min) / (metric.max - metric.min)) * 100));
}

// The face shape card works like a measurement, but it draws the outline of the whole face
const FACE_SHAPE = {
    key: 'face_shape',
    label: 'Face Shape',
    about: 'We compare your forehead, cheekbones, jaw, chin and face length to eight typical shapes. Most faces are a mix of two or three.',
    lines: [...window.FACEMESH_FACE_OVAL, [54, 284], [234, 454], [172, 397], [149, 378], [10, 152]]
};

// Draws the little outline of a face shape, made from the same numbers we use to detect it
function getShapePath(name) {
    const shape = FACE_SHAPES[name];
    const height = 68 + shape.face_length * 5;
    // [how wide, how far down], from the forehead to the chin. The differences are bigger than in real life so you can see them
    const side = [
        [13 + shape.forehead_width * 3, 0],
        [22 + shape.forehead_width * 4, height * 0.16],
        [27, height * 0.42],
        [21 + shape.jaw_width * 5, height * (0.76 - shape.jaw_angle * 0.06)], // Sharp jaws have a lower corner
        [9 + shape.chin_width * 5, height]
    ];
    const outline = [...side, ...side.map(([x, y]) => [-x, y]).reverse()];
    // Curves through the middle of every pair of points, so there are no corners
    const middle = (a, b) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
    const curves = outline.map((point, i) => `Q ${point.join(' ')} ${middle(point, outline[(i + 1) % outline.length])}`);
    return `M ${middle(outline.at(-1), outline[0])} ${curves.join(' ')} Z`;
}

// Builds all the cards once when the page loads. After that we only change the numbers inside them
const cards = {};
const groupBars = {};
function buildCards() {
    for (const [groupKey, group] of Object.entries(GROUPS)) {
        const section = document.createElement('details');
        section.className = 'group';
        section.open = groupKey === 'symmetry';
        section.innerHTML = `
            <summary>
                <span>${group.label}</span>
                <span class="group-score">0%</span>
                <div class="progress-bg"><div class="progress-bar"></div></div>
            </summary>
        `;
        groupBars[groupKey] = { score: section.querySelector('.group-score'), bar: section.querySelector('.progress-bar') };

        METRICS.filter(metric => metric.group === groupKey).forEach(metric => {
            // The brighter part of the bar is where most people land (or the best end, for things like symmetry)
            const zoneStart = metric.best === 'low' ? 0 : getBarPosition(metric, metric.mean - (metric.best === 'high' ? 0 : 0.67 * metric.std));
            const zoneEnd = metric.best === 'high' ? 100 : getBarPosition(metric, metric.mean + (metric.best === 'low' ? 0 : 0.67 * metric.std));

            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'metric-card';
            card.setAttribute('aria-pressed', 'false');
            card.innerHTML = `
                <span class="metric-header">
                    <span class="metric-label">${metric.label}</span>
                    <span class="metric-rating"></span>
                </span>
                <span class="metric-value"><span class="number"></span><span class="unit">${metric.unit}</span></span>
                <span class="range-bar">
                    <span class="range-zone" style="left: ${zoneStart}%; width: ${zoneEnd - zoneStart}%"></span>
                    <span class="range-marker"></span>
                </span>
                <span class="metric-percentile"></span>
            `;
            card.addEventListener('click', () => selectMetric(metric));
            cards[metric.key] = {
                card,
                number: card.querySelector('.number'),
                rating: card.querySelector('.metric-rating'),
                marker: card.querySelector('.range-marker'),
                percentile: card.querySelector('.metric-percentile')
            };
            section.append(card);
        });
        document.getElementById('groups').append(section);
    }

    const shapeCard = document.getElementById('shape-card');
    shapeCard.addEventListener('click', () => selectMetric(FACE_SHAPE));
    cards[FACE_SHAPE.key] = { card: shapeCard };
}

// Highlights one measurement on the face and explains it. Tapping it again turns it off
function selectMetric(metric) {
    selectedMetric = selectedMetric === metric ? null : metric;
    Object.entries(cards).forEach(([key, { card }]) => card.setAttribute('aria-pressed', String(selectedMetric?.key === key)));
    metricInfo.hidden = !selectedMetric;
    if (selectedMetric) metricInfo.innerHTML = `<strong>${metric.label}</strong> ${metric.about}`;
    redrawPhoto();
}

// A photo only gets analyzed once, so we have to ask for a new drawing ourselves
function redrawPhoto() {
    if (photo && lastLandmarks) onResults({ multiFaceLandmarks: [lastLandmarks] });
}

// Updates all the numbers and bars on the screen
function updateUI(values, warnings) {
    document.body.classList.toggle('locked', Boolean(finalResults));
    document.getElementById('live-text').innerText = finalResults ? 'LOCKED RESULT' : 'LIVE';
    saveBtn.disabled = !finalResults;

    // Display our warnings
    if (Date.now() > messageUntil) {
        const good = values && warnings.length === 0;
        qualityMsg.innerText = finalResults ? "✔ Tap any card to see it on your face" : good ? "✔ Excellent Conditions" : "⚠ " + (warnings[0] || "Position face in center");
        qualityMsg.className = 'quality-msg ' + (finalResults || good ? 'good' : 'warn');
    }

    // The live numbers use the middle of the last 15 frames so they don't jump around
    if (values && !finalResults) recentFrames = [...recentFrames, values].slice(-15);
    if (!values && !finalResults) recentFrames = [];

    // If nobody is in front of the camera
    const nothingToShow = !finalResults && recentFrames.length === 0;
    loading.hidden = !nothingToShow;
    results.hidden = nothingToShow;
    if (nothingToShow) {
        if (videoElement.srcObject && !photo) loading.innerText = 'No face detected';
        return;
    }

    // Decide whether to show the Live data or the Locked frozen data
    const displayData = finalResults || combineFrames(recentFrames);
    const { overall, groups } = getOverall(displayData);

    // The big number at the top
    document.getElementById('overall-value').innerText = Math.round(overall);
    document.getElementById('ring-fill').style.strokeDashoffset = 100 - overall;
    document.getElementById('overall-percentile').innerText = `Higher than ${calculatePercentile(OVERALL_STATS, overall)}% of faces`;

    // The face shape, and the three closest matches
    const shapes = getFaceShapes(displayData);
    document.getElementById('face-shape').innerText = shapes[0].name;
    document.getElementById('shape-why').innerText = shapes[0].why;
    document.getElementById('shape-path').setAttribute('d', getShapePath(shapes[0].name));
    document.getElementById('shape-matches').innerHTML = shapes.slice(0, 3).map(({ name, percent }) => `
        <span>${name}</span>
        <span class="progress-bg"><span class="progress-bar" style="width: ${percent}%"></span></span>
        <span class="shape-percent">${Math.round(percent)}%</span>
    `).join('');

    // Only show the strongest ones when the scan is done, so they don't flicker
    const strongest = document.getElementById('strongest');
    strongest.hidden = !finalResults;
    if (finalResults) strongest.innerText = 'Strongest: ' + getStrongest(finalResults).map(metric => metric.label).join(', ');

    // The five groups
    for (const [key, score] of Object.entries(groups)) {
        groupBars[key].score.innerText = `${Math.round(score)}%`;
        groupBars[key].bar.style.width = `${score}%`;
        groupBars[key].bar.className = 'progress-bar ' + (score >= 80 ? 'good' : score >= 50 ? 'avg' : 'bad');
    }

    // Every single measurement
    METRICS.forEach(metric => {
        const value = displayData[metric.key];
        const { number, rating, marker, percentile } = cards[metric.key];
        const { text, className } = getRating(metric, value); // Convert the number into text ("BALANCED", "WIDE", etc)
        number.innerText = value.toFixed(metric.unit ? 1 : 2);
        rating.innerText = text;
        rating.className = `metric-rating ${className}`;
        marker.style.left = `${getBarPosition(metric, value)}%`;
        percentile.innerText = `${metric.more} than ${calculatePercentile(metric, value)}% of faces`;
    });
}

// --- Buttons ---

// Waits for the user to hit the big "START SCAN" button
scanBtn.addEventListener('click', () => {
    if (isScanning) return; // Prevent clicking it twice
    if (photo) backToCamera();
    startOver();
    messageUntil = 0;
    scanStartTime = Date.now();
    isScanning = true;
    scanBtn.classList.add('active'); // Make button glow
    overlay.style.display = 'flex'; // Show the "ANALYZING" movie effect
});

photoBtn.addEventListener('click', () => {
    if (photo) backToCamera();
    else photoInput.click();
});

photoInput.addEventListener('change', () => {
    if (photoInput.files[0]) analyzePhoto(photoInput.files[0]);
    photoInput.value = ''; // So picking the same photo again still works
});

// Hides the video and only shows the mesh, for when you don't want your face on screen
hideBtn.addEventListener('click', () => {
    hideVideo = !hideVideo;
    document.body.classList.toggle('hide-video', hideVideo);
    hideBtn.innerText = hideVideo ? 'SHOW VIDEO' : 'HIDE VIDEO';
    hideBtn.setAttribute('aria-pressed', String(hideVideo));
    redrawPhoto();
});

saveBtn.addEventListener('click', () => {
    if (finalResults && lastLandmarks) saveCard(finalResults, lastLandmarks, lastSize);
});

buildCards();
startCamera();
