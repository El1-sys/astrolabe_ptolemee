/**
 * ASTROLABE ANTIQUE v16.5 - EDITION EXPO INTERACTIVE
 * [1,2,3] Focus Planète | [0] Vue d'ensemble
 * [T] Flux | [S] Style | [C] Reset Tracés
 */

let time = 0;
let isTimeFlowing = true;
let isParchmentMode = true;
let currentFocus = null; // null = ensemble, 0=Mars, 1=Jupiter, 2=Saturne
let zoomLerp = 1;
let offsetLerp;

const PTOL_DATA = [
  { name: "MARS", def: 180, epi: 75, vDef: 0.008, vEpi: 0.025, excent: 30, col: '#E27B58', path: [] },
  { name: "JUPITER", def: 270, epi: 45, vDef: 0.004, vEpi: 0.032, excent: 20, col: '#D39C7E', path: [] },
  { name: "SATURNE", def: 360, epi: 30, vDef: 0.002, vEpi: 0.038, excent: 15, col: '#C5AB6E', path: [] }
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont('Georgia');
  offsetLerp = createVector(0, 0);
}

function draw() {
  if (isParchmentMode) background(245, 230, 200);
  else background(10, 10, 20);

  // Gestion fluide du zoom et du déplacement (Lerp)
  handleCamera();

  translate(width/2 + offsetLerp.x, height/2 + offsetLerp.y);
  scale(zoomLerp);
  
  if (isTimeFlowing) time += 1;

  renderPtolemaicSystem();
  
  resetMatrix();
  drawExhibitionHUD();
}

function handleCamera() {
  let targetZoom = 0.8;
  let targetOffset = createVector(0, 0);

  if (currentFocus !== null) {
    targetZoom = 1.8;
    let p = PTOL_DATA[currentFocus];
    let angleEquant = time * p.vDef;
    let cx = p.excent + cos(angleEquant) * p.def;
    let cy = sin(angleEquant) * p.def;
    targetOffset = createVector(-cx * targetZoom, -cy * targetZoom);
  }

  zoomLerp = lerp(zoomLerp, targetZoom, 0.05);
  offsetLerp.x = lerp(offsetLerp.x, targetOffset.x, 0.05);
  offsetLerp.y = lerp(offsetLerp.y, targetOffset.y, 0.05);
}

function renderPtolemaicSystem() {
  PTOL_DATA.forEach((p, index) => {
    // Si un focus est actif, on estompe les autres
    let alpha = (currentFocus === null || currentFocus === index) ? 255 : 30;
    
    let center = createVector(p.excent, 0);
    let equant = createVector(p.excent * 2, 0);
    let angleEquant = time * p.vDef;
    let cx = center.x + cos(angleEquant) * p.def;
    let cy = center.y + sin(angleEquant) * p.def;
    let px = cx + cos(time * p.vEpi) * p.epi;
    let py = cy + sin(time * p.vEpi) * p.epi;

    if (isTimeFlowing) {
      p.path.push(createVector(px, py));
      if (p.path.length > 2000) p.path.shift();
    }

    // Sillage
    stroke(red(p.col), green(p.col), blue(p.col), alpha);
    strokeWeight(2 / zoomLerp);
    noFill();
    beginShape();
    p.path.forEach(v => vertex(v.x, v.y));
    endShape();

    // Géométrie de construction
    if (currentFocus === index || currentFocus === null) {
      stroke(isParchmentMode ? 100 : 200, alpha * 0.3);
      strokeWeight(1 / zoomLerp);
      ellipse(center.x, center.y, p.def * 2);
      ellipse(cx, cy, p.epi * 2);
      line(equant.x, equant.y, cx, cy); // Ligne d'équité
      
      // Points
      fill(200, 0, 0, alpha); noStroke(); ellipse(0, 0, 8 / zoomLerp); // Terre
      fill(0, 150, 0, alpha); ellipse(equant.x, equant.y, 5 / zoomLerp); // Equant
      
      // Nom de l'équant
      if (currentFocus === index) {
        fill(0, 100, 0);
        textSize(10 / zoomLerp);
        text("ÉQUANT DE " + p.name, equant.x + 10 / zoomLerp, equant.y);
      }
    }

    // Planète
    fill(red(p.col), green(p.col), blue(p.col), alpha);
    ellipse(px, py, 12 / zoomLerp);
  });
}

function drawExhibitionHUD() {
  let mainCol = isParchmentMode ? 60 : 255;
  fill(mainCol);
  textAlign(CENTER);
  textSize(24);
  text("L'ALMAGESTE : MÉCANIQUE DES SPHÈRES", width/2, 60);
  
  textAlign(LEFT);
  textSize(12);
  let uiY = height - 80;
  text("FOCUS : [1] MARS  [2] JUPITER  [3] SATURNE  [0] GLOBAL", 40, uiY);
  text("COMMANDES : [T] FLUX  [S] STYLE  [C] RESET TRACÉS", 40, uiY + 20);
  
  if (currentFocus !== null) {
    textSize(18);
    fill(PTOL_DATA[currentFocus].col);
    text("MODE FOCUS : " + PTOL_DATA[currentFocus].name, 40, 100);
  }
}

function keyPressed() {
  if (key === '1') currentFocus = 0;
  if (key === '2') currentFocus = 1;
  if (key === '3') currentFocus = 2;
  if (key === '0') currentFocus = null;
  if (key === 't' || key === 'T') isTimeFlowing = !isTimeFlowing;
  if (key === 's' || key === 'S') isParchmentMode = !isParchmentMode;
  if (key === 'c' || key === 'C') PTOL_DATA.forEach(p => p.path = []);
  if (key === 'h' || key === 'H') saveCanvas('ALMAGESTE_FOCUS', 'png');
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }