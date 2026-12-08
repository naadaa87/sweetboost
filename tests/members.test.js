// 회원 제도와 콘텐츠의 기본 규칙 점검
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, levelOf, RULES, MISSIONS, missionsOf, BADGES, BOARDS, SOLO, fmtScore, PLAYS } from '../content/levels.mjs';
import { MENU, CATS, TEXTURES, REGIONS, SETS, SEASON, inSet, bySlug } from '../content/menu.mjs';
import { SHOPS } from '../content/shops.mjs';
import { GUIDES } from '../content/guides.mjs';
import { BALANCE, TYPE_Q, TYPES, CAKE_SIZES } from '../content/play.mjs';
import { NAMES, EN_LINE } from '../content/i18n-menu.mjs';
import { K_LINE, UI } from '../content/i18n.mjs';
import { altOf, setSlugs, FOREIGN } from '../content/i18n-core.mjs';
import { checkEmail, checkPassword, hashPassword, verifyPassword } from '../src/members/auth.js';

test('등급: 경계값과 다음 등급', () => {
  assert.equal(levelOf(0).lv, 1);
  assert.equal(levelOf(99).lv, 1);
  assert.equal(levelOf(100).lv, 2);
  assert.equal(levelOf(999999).lv, LEVELS.length);
  assert.equal(levelOf(999999).next, null);
  for (let i = 1; i < LEVELS.length; i++) assert.ok(LEVELS[i].min > LEVELS[i - 1].min);
});
test('미션: 날마다 세 개, 서로 다른 종류', () => {
  for (let d = 1; d <= 28; d++) {
    const ids = missionsOf(`2026-12-${String(d).padStart(2, '0')}`);
    assert.equal(ids.length, 3);
    assert.equal(ids[0], 'attend');
    assert.equal(new Set(ids).size, 3);
    ids.forEach((id) => assert.ok(MISSIONS[id]));
    ids.forEach((id) => assert.ok(RULES[MISSIONS[id].kind] || ['like'].includes(MISSIONS[id].kind)));
  }
});
test('뱃지·게시판·기록 놀이', () => {
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
  assert.ok(BOARDS.some((b) => b.admin));
  SOLO.forEach((s) => assert.ok(PLAYS[s.id]));
  assert.equal(fmtScore('quiz', 900), '900점');
  assert.equal(fmtScore('memory', 31500), '31.5초');
});
test('도감: 주소·분류·식감·사진 번호', () => {
  assert.equal(new Set(MENU.map((m) => m.slug)).size, MENU.length);
  assert.equal(new Set(MENU.map((m) => m.no)).size, MENU.length);
  for (const m of MENU) {
    assert.match(m.slug, /^[a-z0-9-]+$/);
    assert.ok(CATS.some((c) => c.id === m.cat), m.slug);
    assert.ok(REGIONS.some((c) => c.id === m.rg), m.slug);
    assert.ok(m.tex.length && m.tex.every((t) => TEXTURES.some((x) => x.id === t)), m.slug);
    assert.ok(m.sw >= 1 && m.sw <= 5);
    assert.ok(m.line && m.story && m.title);
    if (m.no > 28) assert.ok(m.src && /^https:\/\//.test(m.src[1]), `${m.slug} 참고 자료`);
  }
  SETS.forEach((s) => assert.ok(inSet(s.id).length > 0, s.id));
  SEASON.forEach((s) => s.menu.forEach((k) => assert.ok(bySlug[k])));
});
test('가게·읽을거리·놀이 데이터가 도감과 맞는다', () => {
  SHOPS.forEach((s) => s.menu && assert.ok(bySlug[s.menu], s.slug));
  GUIDES.forEach((g) => g.menu.forEach((k) => assert.ok(bySlug[k], `${g.slug}:${k}`)));
  Object.values(TYPES).forEach((t) => t.menu.forEach((k) => assert.ok(bySlug[k])));
  assert.equal(Object.keys(TYPES).length, 8);
  assert.equal(TYPE_Q.length, 9);
  assert.ok(BALANCE.length >= 30);
  for (let i = 1; i < CAKE_SIZES.length; i++) assert.ok(CAKE_SIZES[i].cm > CAKE_SIZES[i - 1].cm);
});
test('외국어: 모든 메뉴에 이름, 한국 메뉴에 설명', () => {
  for (const m of MENU) {
    assert.ok(EN_LINE[m.slug], m.slug);
    ['zh', 'ja', 'th', 'vi', 'ru'].forEach((l) => assert.ok(NAMES[m.slug][l], `${m.slug}:${l}`));
    if (m.rg === 'kr') ['zh', 'ja', 'th', 'vi', 'ru'].forEach((l) => assert.ok(K_LINE[m.slug][l], `${m.slug}:${l}`));
  }
  FOREIGN.forEach((l) => assert.equal(UI[l].cats.length, CATS.length));
  FOREIGN.forEach((l) => assert.equal(UI[l].tex.length, TEXTURES.length));
});
test('짝 페이지(hreflang) 규칙', () => {
  setSlugs(MENU.map((m) => m.slug), MENU.filter((m) => m.rg === 'kr').map((m) => m.slug));
  assert.equal(Object.keys(altOf('/')).length, 7);
  assert.equal(altOf('/trend').en, '/en/k-dessert');
  assert.equal(altOf('/ja/k-dessert').ko, '/trend');
  assert.equal(Object.keys(altOf('/menu/salt-bread')).length, 7);
  assert.deepEqual(Object.keys(altOf('/menu/basque-cheesecake')), ['ko', 'en']);
  assert.equal(altOf('/rank'), null);
});
test('가입 검사와 비밀번호', async () => {
  assert.equal(checkEmail('A@b.co'), 'a@b.co');
  assert.equal(checkEmail('nope'), null);
  assert.ok(checkPassword('short'));
  const h = await hashPassword({}, 'Passw0rd!x');
  assert.ok(await verifyPassword('Passw0rd!x', h));
  assert.equal(await verifyPassword('wrong', h), false);
});
