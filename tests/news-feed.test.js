import test from 'node:test';
import assert from 'node:assert/strict';
import { personalizeNewsItem } from '../src/news-feed.js';

const attributedPhotoStory = {
  id: 'photo-scope-regression',
  headline: 'Una historia compartida por dos clubes',
  clubIds: ['u-de-chile', 'everton'],
  image: '/assets/u-photo.webp',
  imageAlt: 'El plantel de Universidad de Chile',
  imageClubIds: ['u-de-chile'],
};

test('the general news feed preserves a photo attributed to its club', () => {
  const result = personalizeNewsItem(attributedPhotoStory);
  assert.equal(result.image, attributedPhotoStory.image);
  assert.equal(result.imageAlt, attributedPhotoStory.imageAlt);
  assert.deepEqual(result.imageClubIds, ['u-de-chile']);
  assert.equal(result.perspectiveClubId, undefined);
  assert.notEqual(result, attributedPhotoStory);
});

test('a matching club perspective retains its attributed photo', () => {
  const result = personalizeNewsItem(attributedPhotoStory, 'u-de-chile');
  assert.equal(result.image, attributedPhotoStory.image);
  assert.equal(result.perspectiveClubId, 'u-de-chile');
});

test('another club perspective omits a mismatched photo without mutating the general story', () => {
  const result = personalizeNewsItem(attributedPhotoStory, 'everton');
  assert.equal(result.image, undefined);
  assert.equal(result.perspectiveClubId, 'everton');
  assert.equal(attributedPhotoStory.image, '/assets/u-photo.webp');
  assert.equal(personalizeNewsItem(attributedPhotoStory, '').image, '/assets/u-photo.webp');
});
