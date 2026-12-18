const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('========================================');
console.log('🚀 Starting Homepage Build & Verification');
console.log('========================================\n');

let hasError = false;

function check(name, fn) {
  try {
    process.stdout.write(`• Checking ${name}... `);
    fn();
    console.log('✅ PASS');
  } catch (err) {
    console.log('❌ FAIL');
    console.error(`  Error: ${err.message}`);
    hasError = true;
  }
}

// 1. Verify existence of required core files
const requiredFiles = ['index.html', 'style.css', 'script.js'];
check('Required repository files', () => {
  for (const file of requiredFiles) {
    const fullPath = path.join(__dirname, file);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Missing required file: ${file}`);
    }
    const stats = fs.statSync(fullPath);
    if (stats.size === 0) {
      throw new Error(`File is empty: ${file}`);
    }
  }
});

// 2. Validate index.html contents
check('HTML structure and requirements', () => {
  const htmlContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

  // Verify DOCTYPE and viewport meta
  if (!htmlContent.includes('<!DOCTYPE html>')) {
    throw new Error('Missing <!DOCTYPE html>');
  }
  if (!htmlContent.includes('<meta name="viewport"')) {
    throw new Error('Missing responsive viewport meta tag');
  }

  // Check required sections: Top Menu, Company Intro, 3 Services, Contact, Data Report
  if (!htmlContent.includes('id="about"') && !htmlContent.includes('class="about"')) {
    throw new Error('Missing Company Introduction (About Us) section');
  }
  if (!htmlContent.includes('id="services"') && !htmlContent.includes('class="services"')) {
    throw new Error('Missing Services section');
  }
  if (!htmlContent.includes('id="report"') && !htmlContent.includes('class="report"')) {
    throw new Error('Missing Data Analysis Report section');
  }
  if (!htmlContent.includes('id="contact"') && !htmlContent.includes('class="contact"')) {
    throw new Error('Missing Contact section');
  }
  if (!htmlContent.includes('mailto:') || !htmlContent.includes('tel:')) {
    throw new Error('Missing email (mailto:) or phone (tel:) link in contact section');
  }

  // Check mobile menu elements
  if (!htmlContent.includes('menu-toggle') && !htmlContent.includes('hamburger')) {
    throw new Error('Missing mobile menu toggle element');
  }
});

// 3. Validate JavaScript syntax
check('JavaScript syntax check', () => {
  execSync('node --check script.js', { stdio: 'pipe' });
});

// 4. Validate CSS syntax and colors
check('CSS styling & color scheme', () => {
  const cssContent = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  if (cssContent.length < 500) {
    throw new Error('CSS file is suspiciously short');
  }
  // Check for navy color indicators and white backgrounds
  const hasNavy = /#0[a-f0-9]{5}|#1[a-f0-9]{5}|navy/i.test(cssContent);
  const hasWhite = /#fff|#ffffff|white|#f8fafc/i.test(cssContent);
  if (!hasNavy || !hasWhite) {
    throw new Error('Navy or White color schemes not detected in CSS');
  }

  // Check media query for mobile responsiveness
  if (!cssContent.includes('@media')) {
    throw new Error('Missing responsive @media queries in CSS');
  }
});

// 5. Create production verification artifact in dist/ (optional static bundle mirror)
check('Static build bundle generation (dist/)', () => {
  const distDir = path.join(__dirname, 'dist');
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  for (const file of requiredFiles) {
    fs.copyFileSync(path.join(__dirname, file), path.join(distDir, file));
  }

  const dataDir = path.join(__dirname, 'data');
  const distDataDir = path.join(distDir, 'data');
  if (fs.existsSync(dataDir)) {
    if (!fs.existsSync(distDataDir)) {
      fs.mkdirSync(distDataDir, { recursive: true });
    }
    const dataFiles = fs.readdirSync(dataDir);
    for (const df of dataFiles) {
      fs.copyFileSync(path.join(dataDir, df), path.join(distDataDir, df));
    }
  }
});

console.log('\n========================================');
if (hasError) {
  console.error('❌ Build failed with errors.');
  process.exit(1);
} else {
  console.log('🎉 Build and verification completed successfully!');
  console.log('   All files are valid and ready for deployment.');
  console.log('========================================');
  process.exit(0);
}
