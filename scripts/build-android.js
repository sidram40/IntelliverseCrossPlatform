const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ENV = process.argv[2];
const VALID_ENVS = ['dev', 'qa', 'sta', 'prod'];

if (!ENV || !VALID_ENVS.includes(ENV)) {
  console.error('Please specify a valid environment: dev, qa, sta, or prod');
  process.exit(1);
}

// Build the APK
console.log(`Building ${ENV} APK...`);
try {
  // Use Windows-compatible command
  execSync('cd android && gradlew.bat assembleRelease', { stdio: 'inherit' });
  
  // Rename the APK to include environment
  const sourcePath = path.join(__dirname, '../android/app/build/outputs/apk/release/app-release.apk');
  const targetPath = path.join(__dirname, `../android/app/build/outputs/apk/release/IntelliverseApp-${ENV.toUpperCase()}.apk`);
  
  if (fs.existsSync(sourcePath)) {
    fs.renameSync(sourcePath, targetPath);
    console.log(`Successfully built ${ENV} APK!`);
    console.log(`APK location: ${targetPath}`);
  } else {
    console.error('APK not found at expected location:', sourcePath);
    process.exit(1);
  }
} catch (error) {
  console.error('Build failed:', error);
  process.exit(1);
} 