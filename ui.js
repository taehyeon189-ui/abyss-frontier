// 화면 아이콘(벡터). HTML에서는 <i class="ic" data-i="이름">으로 쓴다
const ICON={
gun:'<path d="M4 20 17 7"/><path d="M13.5 4.5 20.5 3.5 19.5 10.5Z" fill="currentColor"/><path d="M4.5 15.5 8.5 19.5"/><path d="M8 12l4 4"/>',
zap:'<path d="M13 5.500 8.500 12.500H12L11 18.500 15.500 11H12z" fill="currentColor"/><path d="M5.500 6.500a9 9 0 0 0 0 11M18.500 6.500a9 9 0 0 1 0 11"/>',
claw:'<path d="M12 3v5"/><path d="M12 8C7 8.500 5 12 6 16l3.500 3.500"/><path d="M12 8c5 .5 7 4 6 8l-3.500 3.500"/><circle cx="12" cy="8" r="1.700" fill="currentColor"/>',
sonar:'<circle cx="12" cy="12" r="1.800" fill="currentColor"/><path d="M8 16a5.600 5.600 0 0 1 0-8M16 8a5.600 5.600 0 0 1 0 8M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14"/>',
lamp:'<path d="M3 10h8v4H3z" fill="currentColor"/><path d="M11 10l4-3v10l-4-3z" fill="currentColor"/><path d="M18.500 12H22M18 7.500l2.500-1.500M18 16.500l2.500 1.500"/>',
boost:'<path d="M5 6l6 6-6 6M13 6l6 6-6 6"/>',
oxy:'<path d="M12 3.500c3.500 4.200 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0c0-3 2-5.800 5.500-10Z" fill="currentColor"/>',
pow:'<path d="M13.500 2.500 5 13.500h5.500L9.500 21.500 19 10h-6z" fill="currentColor"/>',
hull:'<path d="M12 3l7.500 2.800V11c0 5-3.200 8.300-7.500 10-4.300-1.700-7.500-5-7.500-10V5.800z" fill="currentColor"/>',
bag:'<path d="M4 9h16l-1 11H5z" fill="currentColor" fill-opacity=".25"/><path d="M8.500 9V7a3.500 3.500 0 0 1 7 0v2"/>',
eng:'<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 10c-3-3-2-7 0-7s3 4 0 7ZM13.700 13c4.100-1.100 7 1.800 6 3.500s-4.900.6-6-3.500ZM10.300 13c-1.100 4.100-5 5.200-6 3.500s1.900-4.600 6-3.500Z" fill="currentColor" fill-opacity=".3"/>',
coin:'<circle cx="12" cy="12" r="8.500" fill="currentColor" fill-opacity=".25"/><path d="M8 9l2 6 2-5 2 5 2-6"/>',
pause:'<path d="M9 6v12M15 6v12" stroke-width="3"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const dressUI=()=>{for(const e of document.querySelectorAll('[data-i]'))e.innerHTML=icon(e.dataset.i)};
