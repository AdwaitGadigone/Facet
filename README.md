# Facet

Look into your webcam and Facet maps 468 points on your face in real time, right in your browser.

**[Try it live](https://chudjs.vercel.app)** · **[Watch the demo](https://www.youtube.com/watch?v=Jv91GEhY3nk)**

[![Watch the Facet demo on YouTube](https://img.youtube.com/vi/Jv91GEhY3nk/0.jpg)](https://www.youtube.com/watch?v=Jv91GEhY3nk)

> Made for learning and for fun. Don't read too much into the numbers.

## What it does

- **Live face tracking** with Google's MediaPipe Face Mesh, with the measurements drawn right on the video
- **10 second scan** that uses many frames, so one shaky frame can't throw off your result
- **Runs on your computer.** There's no server, so your video never gets uploaded

## What it measures

| Metric | What it is | Benchmark |
| --- | --- | --- |
| Canthal tilt | The angle of your eyes compared to level | Positive means the outer corners sit higher |
| FWHR | Face width divided by upper face height | Above 1.9 counts as high |
| Midface ratio | How compact the middle third of the face is | Below 0.95 counts as compact |
| Symmetry | How closely the two sides match | Most people land between 85 and 95% |
| Golden ratio | How evenly the middle and lower parts of your face split | Higher is more even |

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

## Made by

Jayden Chan, Adwait Gadigone and Hasan Naqvi
