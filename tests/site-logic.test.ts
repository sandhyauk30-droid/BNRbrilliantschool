import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');

test('verified school facts remain accurately present in index.html', () => {
  const requiredFacts = [
    'BNR Brilliant High School',
    '2007',
    'Telangana State Board (SSC)',
    '16:1–20:1',
    '36220790264',
    'Balina Veera Reddy',
    'Balina Madhavi Reddy',
    '+91 99512 90727',
    'veerareddy.kts@gmail.com',
    '8-3-228/82/Svn/115, Swamy Vivekananda Nagar, Road No. 7, Film Nagar (CC65+9JX, Deen Dayal Nagar, Hakimpet), Hyderabad, Telangana 500096',
    'Opposite Round Table High School',
    'https://www.google.com/maps/place//data=!4m2!3m1!1s0x3bcb96c7c57d187b:0x41d237258ad9530b',
    'https://wa.me/919951290727',
    '8:00 AM – 2:00 PM',
    '8:00 AM – 4:00 PM',
    'Film Nagar Twd Darga bus stop (2 min walk)',
    'Jubilee Hills Check Post Metro (~2 km)',
  ];
  for (const fact of requiredFacts) {
    assert.ok(html.includes(fact), `Missing required fact: ${fact}`);
  }
});

test('About Us and Academics appear first in navigation and page order', () => {
  const sectionOrder = [
    'id="top"',
    'id="about"',
    'id="academics"',
    'id="leadership"',
    'id="campus"',
    'id="contact"',
  ];
  const indices = sectionOrder.map((marker) => {
    const idx = html.indexOf(marker);
    assert.ok(idx !== -1, `Section marker missing: ${marker}`);
    return idx;
  });
  for (let i = 1; i < indices.length; i++) {
    assert.ok(
      indices[i] > indices[i - 1],
      `Section order mismatch: ${sectionOrder[i]} must appear after ${sectionOrder[i - 1]}`
    );
  }

  const desktopNavMatch = html.match(/<nav aria-label="Primary navigation"[\s\S]*?<\/nav>/);
  assert.ok(desktopNavMatch, 'Desktop navigation must exist');
  const navLabels = [...desktopNavMatch[0].matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1].trim());
  assert.deepEqual(navLabels, ['About Us', 'Academics', 'Leadership', 'Campus', 'Contact']);

  const mobileNavMatch = html.match(/<nav aria-label="Mobile navigation links"[\s\S]*?<\/nav>/);
  assert.ok(mobileNavMatch, 'Mobile navigation must exist');
  const mobileLabels = [...mobileNavMatch[0].matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1].trim());
  assert.deepEqual(mobileLabels, ['About Us', 'Academics', 'Leadership', 'Campus', 'Contact']);
});

test('hero and About Us photos are present while Campus section has zero photos or lightbox', () => {
  assert.ok(html.includes('hero_campus_1798390530801.jpg'), 'Hero photo should be restored');
  assert.ok(html.includes('about_heritage_1798390530407.jpg'), 'About Us photo should be restored');

  const campusMatch = html.match(/<section id="campus"[\s\S]*?<\/section>/);
  assert.ok(campusMatch, 'Campus section must exist');
  const campusHtml = campusMatch[0];
  assert.equal(/<img\b/i.test(campusHtml), false, 'Campus section must not contain <img> tags');

  const removedCampusTokens = [
    'lightbox-modal',
    'GALLERY_ITEMS',
    'wrapGalleryIndex',
    'gallery-trigger',
    'campus_classroom',
    'campus_library',
    'campus_labs',
    'campus_playground',
    'View photo',
  ];
  for (const token of removedCampusTokens) {
    assert.equal(html.includes(token), false, `Campus photo/lightbox token should not remain: ${token}`);
  }
});

test('campus visit form, admission enquiry section, and dead links are completely removed', () => {
  const forbidden = [
    'id="admissions"',
    'href="#admissions"',
    'id="visit-form"',
    'Request a Campus Visit',
    'api.web3forms.com',
    'YOUR_ACCESS_KEY_HERE',
    'id="docs-modal"',
    'stage-enquire-btn',
    'validateEnquiryForm',
  ];
  for (const token of forbidden) {
    assert.equal(html.includes(token), false, `Removed token should not remain: ${token}`);
  }
});

test('strict exclusion: no fee payment, pricing, checkout, or alert/confirm calls', () => {
  const bodyOnly = html.split('<body')[1] || '';
  const visibleText = bodyOnly.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').toLowerCase();
  assert.doesNotMatch(visibleText, /\b(tuition|fee structure|pay fees|fee payment|checkout|pricing|rs\.|₹)\b/);
  const scriptOnly = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  assert.doesNotMatch(scriptOnly, /\b(alert|confirm|prompt)\s*\(/);
});
