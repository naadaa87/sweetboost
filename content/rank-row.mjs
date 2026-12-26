// 순위 한 줄. 빌드(정적 화면), 서버(표가 생긴 뒤의 첫 화면), 화면 스크립트가 같이 씁니다. 표가 없는 메뉴에는 등수를 붙이지 않습니다.
const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const rankRow = (m, i = 0, unit = '점') => {
  const on = m.v > 0;
  return `<li><a href="/menu/${m.slug}"><span class="rn${on ? (i < 3 ? ' top' : '') : ' none'}">${on ? i + 1 : '–'}</span><img src="/img/s/${m.no}.webp" alt="" width="64" height="64" loading="lazy"><span class="rt"><b>${e(m.ko)}</b><small>${e(m.line)}</small></span><span class="rv">${on ? `<b>${m.v.toLocaleString('ko-KR')}</b><small>${e(unit)}</small>` : '<small>집계 전</small>'}</span></a>${on ? `<span class="rbar"><i style="width:${m.w || 0}%"></i></span>` : ''}</li>`;
};
