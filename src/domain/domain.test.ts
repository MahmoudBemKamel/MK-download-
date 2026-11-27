import test from 'node:test';
import assert from 'node:assert/strict';
import { buildQualityOptions, formatDuration, parseSocialUrl } from './urlExtractor';
import { computeWatermarkGeometry, getFfmpegPresetArgs } from './watermarkMath';

test('parseSocialUrl detects all 5 supported platforms', () => {
  assert.equal(parseSocialUrl('https://x.com/user/status/12345').ok, true);
  const tw = parseSocialUrl('https://twitter.com/user/status/999');
  assert.equal(tw.ok && tw.platform, 'x');

  const fb = parseSocialUrl('https://fb.watch/abc123/');
  assert.equal(fb.ok && fb.platform, 'facebook');

  const ig = parseSocialUrl('https://www.instagram.com/reel/C8xK9mZ/');
  assert.equal(ig.ok && ig.platform, 'instagram');

  const tt = parseSocialUrl('https://vm.tiktok.com/ZM8abc/');
  assert.equal(tt.ok && tt.platform, 'tiktok');

  const yt = parseSocialUrl('https://youtu.be/dQw4w9WgXcQ');
  assert.equal(yt.ok && yt.platform, 'youtube');
});

test('parseSocialUrl returns clear Arabic error codes for invalid or unavailable URLs', () => {
  const empty = parseSocialUrl('   ');
  assert.equal(empty.ok, false);
  if (!empty.ok) assert.equal(empty.code, 'EMPTY_URL');

  const malformed = parseSocialUrl('not a valid link');
  assert.equal(malformed.ok, false);
  if (!malformed.ok) assert.equal(malformed.code, 'INVALID_URL');

  const unsupported = parseSocialUrl('https://vimeo.com/123456');
  assert.equal(unsupported.ok, false);
  if (!unsupported.ok) assert.equal(unsupported.code, 'UNSUPPORTED_PLATFORM');

  const unavailable = parseSocialUrl('https://youtube.com/watch?v=private_video');
  assert.equal(unavailable.ok, false);
  if (!unavailable.ok) assert.equal(unavailable.code, 'CONTENT_UNAVAILABLE');
});

test('formatDuration and buildQualityOptions calculate accurate metadata', () => {
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(3661), '1:01:01');

  const landscapeOpts = buildQualityOptions('16:9', 120);
  assert.equal(landscapeOpts.length, 4);
  assert.equal(landscapeOpts[0].resolution, '1920×1080');

  const verticalOpts = buildQualityOptions('9:16', 45);
  assert.equal(verticalOpts[0].resolution, '1080×1920');
  assert.equal(verticalOpts[3].format, 'mp3');
});

test('computeWatermarkGeometry preserves aspect ratios and calculates FFmpeg overlay filter', () => {
  const landscape = computeWatermarkGeometry(1920, 1080, {
    enabled: true,
    preset: 'seal',
    scalePercent: 14,
    opacityPercent: 75,
    position: 'bottom-right',
  });
  assert.equal(landscape.targetWidthPx, 151); // 14% of 1080
  assert.equal(landscape.opacityAlpha, 0.75);
  assert.match(landscape.ffmpegOverlayExpr, /^W-w-\d+:H-h-\d+$/);
  assert.ok(landscape.ffmpegFilterComplex.includes('colorchannelmixer=aa=0.75'));

  const topLeft = computeWatermarkGeometry(1080, 1920, {
    enabled: true,
    preset: 'monogram',
    scalePercent: 14,
    opacityPercent: 60,
    position: 'top-left',
  });
  assert.equal(topLeft.targetWidthPx, 151); // 14% of shorter side (1080)
  assert.equal(topLeft.ffmpegOverlayExpr, `${topLeft.marginXPx}:${topLeft.marginYPx}`);

  assert.deepEqual(getFfmpegPresetArgs('fast'), { preset: 'ultrafast', crf: '23' });
  assert.deepEqual(getFfmpegPresetArgs('quality'), { preset: 'medium', crf: '18' });
});
