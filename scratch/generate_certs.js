import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const certsDir = path.join(__dirname, '..', 'certifications');
if (!fs.existsSync(certsDir)) {
    fs.mkdirSync(certsDir, { recursive: true });
}

function createSVG(title, org, color1, color2, certId) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 650" width="1000" height="650">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#060614"/>
      <stop offset="50%" stop-color="#0A0A26"/>
      <stop offset="100%" stop-color="#03030D"/>
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${color1}"/>
      <stop offset="100%" stop-color="${color2}"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1000" height="650" fill="url(#bgGrad)"/>

  <!-- Outer Glowing Border -->
  <rect x="25" y="25" width="950" height="600" rx="16" fill="none" stroke="${color1}" stroke-width="4" filter="url(#glow)" opacity="0.8"/>
  <rect x="40" y="40" width="920" height="570" rx="12" fill="none" stroke="${color2}" stroke-width="1.5" opacity="0.5"/>

  <!-- Corner Tech Accents -->
  <path d="M 40 80 L 40 40 L 80 40" fill="none" stroke="${color1}" stroke-width="4"/>
  <path d="M 960 80 L 960 40 L 920 40" fill="none" stroke="${color1}" stroke-width="4"/>
  <path d="M 40 570 L 40 610 L 80 610" fill="none" stroke="${color1}" stroke-width="4"/>
  <path d="M 960 570 L 960 610 L 920 610" fill="none" stroke="${color1}" stroke-width="4"/>

  <!-- Header Badge -->
  <rect x="350" y="65" width="300" height="40" rx="20" fill="rgba(0,243,255,0.08)" stroke="${color1}" stroke-width="1.5"/>
  <text x="500" y="91" font-family="'Orbitron', sans-serif, system-ui" font-size="14" font-weight="bold" fill="${color1}" text-anchor="middle" letter-spacing="3">${org.toUpperCase()} ACCREDITATION</text>

  <!-- Main Certificate Title -->
  <text x="500" y="210" font-family="'Orbitron', sans-serif, system-ui" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">${title}</text>

  <!-- Subtitle -->
  <text x="500" y="260" font-family="'Inter', sans-serif, system-ui" font-size="16" fill="#A0A0C0" text-anchor="middle">This is to certify that the individual has successfully demonstrated professional mastery in</text>

  <!-- Highlight Pill -->
  <rect x="200" y="295" width="600" height="55" rx="12" fill="rgba(157,0,255,0.12)" stroke="${color2}" stroke-width="1"/>
  <text x="500" y="331" font-family="'Orbitron', sans-serif, system-ui" font-size="18" font-weight="bold" fill="url(#accentGrad)" text-anchor="middle">${title} Architecture</text>

  <!-- Recipient Name -->
  <text x="500" y="420" font-family="'Orbitron', sans-serif, system-ui" font-size="26" font-weight="bold" fill="#FFFFFF" text-anchor="middle" letter-spacing="2">VIGNESH AADEPU</text>
  <line x1="320" y1="440" x2="680" y2="440" stroke="url(#accentGrad)" stroke-width="2"/>

  <!-- Footer Info -->
  <text x="120" y="540" font-family="'Orbitron', sans-serif, system-ui" font-size="12" fill="#8080A0">CREDENTIAL ID: <tspan fill="${color1}">${certId}</tspan></text>
  <text x="880" y="540" font-family="'Orbitron', sans-serif, system-ui" font-size="12" fill="#8080A0" text-anchor="end">STATUS: <tspan fill="#00FF87">VERIFIED &amp; ACTIVE</tspan></text>

  <!-- Security Seal Icon -->
  <circle cx="500" cy="530" r="32" fill="rgba(0,243,255,0.1)" stroke="${color1}" stroke-width="2"/>
  <polygon points="500,510 515,520 515,535 500,545 485,535 485,520" fill="none" stroke="${color1}" stroke-width="2"/>
  <text x="500" y="582" font-family="'Orbitron', sans-serif, system-ui" font-size="10" fill="${color1}" text-anchor="middle">OFFICIAL BADGE</text>
</svg>`;
}

const cert1 = createSVG("Microsoft Certified: Network Associate Security", "Microsoft", "#00F3FF", "#9D00FF", "MS-SEC-992014-X");
const cert2 = createSVG("Google Cloud Machine Learning Engineer", "Google Cloud", "#4285F4", "#00F3FF", "GCP-MLE-883192");
const cert3 = createSVG("AWS Certified Solutions Architect – Associate", "Amazon Web Services", "#FF9900", "#FFD700", "AWS-SA-773019");

fs.writeFileSync(path.join(certsDir, 'sample_microsoft_security.svg'), cert1);
fs.writeFileSync(path.join(certsDir, 'sample_gcp_ml.svg'), cert2);
fs.writeFileSync(path.join(certsDir, 'sample_aws_sa.svg'), cert3);

console.log('Successfully generated 3 vector SVG certificates in certifications folder!');
