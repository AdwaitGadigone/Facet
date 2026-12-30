# Facet

Look into your webcam and Facet maps 478 points on your face in real time, takes 39 measurements, works out your face shape, and turns it all into one overall score. All of it runs in your browser.

**[Try it live](https://chudjs.vercel.app)** · **[Watch the demo](https://www.youtube.com/watch?v=Jv91GEhY3nk)**

![Facet after a scan, with the video hidden](docs/scan.png)

> Made for learning and for fun. Math can't tell you how good you look.

The demo video shows an earlier version with 5 measurements.

## What it does

- **Live face tracking** with Google's MediaPipe Face Mesh, with the measurements drawn right on the video
- **10 second scan** that uses many frames, so one shaky frame can't throw off your result. Frames where you look away get skipped
- **Overall score**, plus one for each group
- **Face shape**, with how close you are to each one: oval, round, square, rectangle, oblong, heart, diamond or triangle
- **Tap any card** to see that measurement drawn on your face
- **Use a photo** if you don't have a webcam
- **Hide video** shows only the mesh
- **Save card** downloads your result as a picture, without your face in it
- **Runs on your computer.** There's no server, so your video never gets uploaded

## What it measures

| Group | Measurements |
| --- | --- |
| Symmetry | Symmetry, eye match, mouth level, nose center, jaw match, brow level |
| Proportions | Golden ratio, facial fifths, face balance, face length, forehead width, facial thirds, lower third, face taper |
| Eyes & brows | Eye tilt, eye shape, eye spacing, pupil spacing, brow height, brow tilt, eye size, brow length, eye-mouth angle |
| Nose & midface | Face width (FWHR), midface ratio, nose width, nose shape, nose length, eye-nose angle, philtrum |
| Mouth & jaw | Mouth width, lip balance, chin length, jaw width, jaw angle, lip fullness, mouth to eyes, chin width, chin angle |

<img src="docs/card.png" width="380" alt="A saved result card with the overall score and a bar for each group">

## How the score works

We ran the same code on 1,397 front-facing photos from [LFW](https://en.wikipedia.org/wiki/Labeled_Faces_in_the_Wild), a public face research dataset, to get a real average and spread for every measurement. That's where the percentiles come from.

Each measurement gets a score from 0 to 100. For things like symmetry, more is better. For things like nose width, closer to average scores higher. The five groups then get mixed into the overall score:

| Symmetry | Proportions | Eyes & brows | Nose & midface | Mouth & jaw |
| --- | --- | --- | --- | --- |
| 25% | 25% | 20% | 15% | 15% |

The average face scores 80%. LFW is mostly photos of famous men taken in the 2000s, so it doesn't represent everyone. Smiling, your camera's lens and the angle all change the numbers too.

## How the face shape works

Each of the eight shapes has a typical face length, forehead, jaw, chin and jaw angle. A diamond, for example, has a narrow forehead and chin with the cheekbones as the widest part. Facet checks how far you are from each one and shows the three closest as percentages, because most faces are a mix.

## Run it

You need Node.js 18 or newer and a webcam.

```bash
git clone https://github.com/AdwaitGadigone/Facet.git
cd Facet
npm install
npm run dev
```

Open http://localhost:5173. If that port is busy, Vite picks the next one and prints the link.

Then allow the camera, centre your face until the light turns green, and press **START 10s SCAN**.

## Files

| File | What it does |
| --- | --- |
| `src/analysis.js` | The math for every measurement |
| `src/metrics.js` | The averages, the scoring and the face shape |
| `src/main.js` | The webcam, the scan and everything on the screen |
| `src/card.js` | The picture you can save |
| `src/geometry.js` | Distances and angles |

## Made by

Jayden Chan, Adwait Gadigone and Hasan Naqvi
