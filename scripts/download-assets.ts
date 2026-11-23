#!/usr/bin/env ts-node
/**
 * Star Rail Atlas Asset Downloader
 * Downloads character portraits, light cones, relics, path icons from star-rail-atlas
 * https://github.com/Nwflower/star-rail-atlas
 */

import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';
import { pipeline } from 'stream/promises';

const BASE_URL = 'https://raw.githubusercontent.com/Nwflower/star-rail-atlas/master';
const ASSETS_DIR = path.resolve(__dirname, '../assets');

interface AssetConfig {
  category: string;
  subdir: string;
  files: string[];
}

// Asset manifest from star-rail-atlas
const ASSETS_TO_DOWNLOAD: AssetConfig[] = [
  // Character portraits (17 characters from constants)
  {
    category: 'Characters',
    subdir: 'images/characters',
    files: [
      'trailblazer_destruction.png',
      'trailblazer_preservation.png',
      'dan_heng.png',
      'march_7th.png',
      'herta.png',
      'welt.png',
      'kafka.png',
      'silver_wolf.png',
      'blade.png',
      'jingliu.png',
      'topaz.png',
      'guinaifen.png',
      'huohuo.png',
      'fu_xuan.png',
      'luocha.png',
      'bailu.png',
      'natasha.png',
    ],
  },
  // Light cones (7 from constants)
  {
    category: 'Light Cones',
    subdir: 'images/lightcones',
    files: [
      'lightcone_destruction.png',
      'lightcone_preservation.png',
      'lightcone_hunt.png',
      'lightcone_erudition.png',
      'lightcone_harmony.png',
      'lightcone_nihility.png',
      'lightcone_abundance.png',
    ],
  },
  // Path icons (7 paths)
  {
    category: 'Paths',
    subdir: 'images/paths',
    files: [
      'path_destruction.png',
      'path_preservation.png',
      'path_hunt.png',
      'path_erudition.png',
      'path_harmony.png',
      'path_nihility.png',
      'path_abundance.png',
    ],
  },
  // Relic icons (relic sets)
  {
    category: 'Relics',
    subdir: 'images/relics',
    files: [
      'relic_guard.png',
      'relic_destroyer.png',
      'relic_hunter.png',
      'relic_erudition.png',
      'relic_harmony.png',
      'relic_nihility.png',
      'relic_abundance.png',
      'relic_messenger.png',
      'relic_passerby.png',
      'relic_iron_cavalry.png',
      'relic_space_seafarer.png',
      'relic_genius.png',
      'relic_wastelander.png',
      'relic_firmament.png',
      'relic_artificer.png',
    ],
  },
  // UI Elements
  {
    category: 'UI',
    subdir: 'images/ui',
    files: [
      'ui_border_corner.png',
      'ui_border_edge.png',
      'ui_panel_bg.png',
      'ui_button_primary.png',
      'ui_button_secondary.png',
      'ui_progress_bg.png',
      'ui_progress_fill.png',
      'ui_star_rail_logo.png',
      'ui_warp_effect.png',
    ],
  },
];

// Sound assets (placeholder - actual sounds would need to be created or sourced)
const SOUND_ASSETS = [
  { category: 'UI', subdir: 'sounds/ui', files: ['button_press.mp3', 'switch_toggle.mp3', 'success.mp3', 'error.mp3', 'notification.mp3'] },
  { category: 'Notifications', subdir: 'sounds/notifications', files: ['default.mp3', 'gentle.mp3', 'urgent.mp3', 'achievement.mp3', 'reminder.mp3'] },
  { category: 'Music', subdir: 'sounds/music', files: ['focus_ambient.mp3', 'break_ambient.mp3', 'main_theme.mp3'] },
];

async function downloadFile(url: string, destPath: string): Promise<boolean> {
  return new Promise((resolve) => {
    const file = fs.createWriteStream(destPath);
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        pipeline(response, file)
          .then(() => {
            console.log(`  ✓ Downloaded: ${path.basename(destPath)}`);
            resolve(true);
          })
          .catch((err) => {
            console.error(`  ✗ Failed: ${path.basename(destPath)} - ${err.message}`);
            fs.unlink(destPath, () => {});
            resolve(false);
          });
      } else {
        console.error(`  ✗ Failed: ${path.basename(destPath)} - HTTP ${response.statusCode}`);
        file.close();
        fs.unlink(destPath, () => {});
        resolve(false);
      }
    }).on('error', (err) => {
      console.error(`  ✗ Error: ${path.basename(destPath)} - ${err.message}`);
      file.close();
      fs.unlink(destPath, () => {});
      resolve(false);
    });
  });
}

async function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function downloadAssets() {
  console.log('🚀 Star Rail Atlas Asset Downloader');
  console.log('=====================================\n');

  let totalDownloaded = 0;
  let totalFailed = 0;

  for (const assetConfig of ASSETS_TO_DOWNLOAD) {
    console.log(`📁 ${assetConfig.category} (${assetConfig.files.length} files)`);
    const destDir = path.join(ASSETS_DIR, assetConfig.subdir);
    await ensureDir(destDir);

    for (const file of assetConfig.files) {
      const url = `${BASE_URL}/${assetConfig.subdir}/${file}`;
      const destPath = path.join(destDir, file);

      // Skip if already exists
      if (fs.existsSync(destPath)) {
        console.log(`  ⏭ Skipped (exists): ${file}`);
        totalDownloaded++;
        continue;
      }

      const success = await downloadFile(url, destPath);
      if (success) totalDownloaded++;
      else totalFailed++;

      // Small delay to be nice to the server
      await new Promise((r) => setTimeout(r, 100));
    }
    console.log('');
  }

  // Create placeholder sound files info
  console.log('📁 Sounds (placeholder info)');
  for (const soundConfig of SOUND_ASSETS) {
    const destDir = path.join(ASSETS_DIR, soundConfig.subdir);
    await ensureDir(destDir);
    for (const file of soundConfig.files) {
      const destPath = path.join(destDir, file);
      if (!fs.existsSync(destPath)) {
        // Create a README instead of actual sound files
        const readmePath = path.join(destDir, 'README.md');
        if (!fs.existsSync(readmePath)) {
          fs.writeFileSync(readmePath, `# ${soundConfig.category} Sounds\n\nPlace your ${soundConfig.category.toLowerCase()} sound files here:\n\n${soundConfig.files.map(f => `- ${f}`).join('\n')}\n\nFormat: MP3, 44.1kHz, stereo\nDuration: UI sounds < 1s, Notifications 1-3s, Music loops 30-60s\n`);
        }
      }
    }
    console.log(`  📝 Created README for ${soundConfig.category} sounds`);
  }

  // Create asset manifest
  const manifest = {
    version: '1.0.0',
    downloadedAt: new Date().toISOString(),
    source: 'https://github.com/Nwflower/star-rail-atlas',
    categories: ASSETS_TO_DOWNLOAD.map(c => ({
      category: c.category,
      count: c.files.length,
      path: c.subdir,
    })),
    sounds: SOUND_ASSETS.map(s => ({
      category: s.category,
      count: s.files.length,
      path: s.subdir,
    })),
  };

  fs.writeFileSync(
    path.join(ASSETS_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  );

  console.log('\n=====================================');
  console.log(`✅ Download complete!`);
  console.log(`   Downloaded: ${totalDownloaded}`);
  console.log(`   Failed: ${totalFailed}`);
  console.log(`   Manifest: ${path.join(ASSETS_DIR, 'manifest.json')}`);
  console.log('\n📝 Note: Sound files need to be added manually.');
  console.log('   Check the README.md files in each sounds/ subdirectory.');

  if (totalFailed > 0) {
    console.log('\n⚠️  Some files failed to download. You may need to:');
    console.log('   1. Check your internet connection');
    console.log('   2. Verify the file names match the repository');
    console.log('   3. Download manually from https://github.com/Nwflower/star-rail-atlas');
    process.exit(1);
  }
}

// Run the downloader
downloadAssets().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});