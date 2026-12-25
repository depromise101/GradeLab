# GradeLab Lite — source code

This is the source of the published GradeLab Lite prototype, including the original advanced analytics workspace. No ChatGPT hosting settings or credentials are included.

## Files
- index.html — one-page grade and exam target calculator
- lite.css — styling for GradeLab Lite
- lite.js — grade calculation and interactive controls
- analytics.html — original academic analytics workspace
- style.css — advanced workspace styling
- app.js — illustrative weighted model, scenarios, comparisons and CSV export

## Run locally (Windows)
1. Extract this ZIP into a folder (for example, Documents/GradeLab-Lite).
2. Open a terminal in that extracted folder.
3. Run:
   python -m http.server 8000
4. Open http://localhost:8000 in your browser. Press Ctrl+C in the terminal to stop the server.

You can also open index.html directly for the main calculator. The local server is recommended to ensure all navigation works.

## Deploy
Upload the extracted files into the root of your own GitHub repository. They can be hosted by any static website host. No package install or build step is required.

## Model
GradeLab Lite is an arithmetic scenario calculator, not a fitted ML predictor. The default 30/70 assessment/exam split is illustrative and can be changed. The advanced workspace uses untrained illustrative weights; validate them with consent-based, anonymised data before offering predictions.
