import { initEdition } from './edition.js';
// 당충전 사이트 묶음(site.js) 시작점
import { $, $$ } from './util.js';
import { initMember } from './api.js';
import { initLogin, initJoin, initReset, initMe, initRank, initLevel } from './account.js';
import { initCommunity, initPost, initWrite, flushPostReward } from './community.js';
import { initTrack, initFeedback, initHome, initMenu, initItem, initRankItems, initSearch, initBook, initMeExtra, markCards } from './sweet.js';
import { PLAYERS } from './play.js';
import { initLang } from './i18n.js';

const PAGES = { home: initHome, menu: initMenu, item: initItem, search: initSearch, book: initBook, login: initLogin, join: initJoin, reset: initReset, me: initMe, level: initLevel, community: initCommunity, 'com-post': initPost, 'com-write': initWrite };

function boot() {
  const app = document.body.dataset.app || '';
  initMember();
  initTrack();
  initFeedback();
  initLang();
  initEdition();
  try {
    if (app === 'rank' && $('#rank-items')) initRankItems();
    else if (app === 'rank') initRank();
    else if (PAGES[app]) PAGES[app]();
    else if (PLAYERS[app]) PLAYERS[app]();
    if (app === 'me') initMeExtra();
    if (app === 'com-post') flushPostReward();
    if (['set', 'season', 'guide', 'shop', 'item', 'home'].includes(app)) markCards();
  } catch (e) {
    console.error(e);
  }
  // 달력에서 이번 달 표시
  const m = new Date().getMonth() + 1;
  $$('.cal-m').forEach((el) => el.classList.toggle('on', Number(el.dataset.m) === m));
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
