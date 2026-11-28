// 由IRATA开发
import {
  MAX_SHELLS,
  cloneGame,
  createGame,
  fireShell,
  getProbability,
  invertShell,
  revealShell,
} from './src/state.js?v=1.2';

const elements = Object.fromEntries([
  'setup-view',
  'tracker-view',
  'live-options',
  'blank-options',
  'live-count-label',
  'blank-count-label',
  'setup-summary',
  'start-button',
  'round-number',
  'github-button',
  'alipay-button',
  'wechat-button',
  'donation-popover',
  'donation-title',
  'donation-close',
  'donation-qr-image',
  'donation-qr-placeholder',
  'undo-button',
  'next-button',
  'remaining-label',
  'remaining-live',
  'remaining-blank',
  'live-percent',
  'blank-percent',
  'live-bar',
  'blank-bar',
  'chamber-status',
  'slots',
  'fire-live',
  'fire-blank',
  'phone-button',
  'inverter-button',
  'tracker-message',
  'modal-root',
].map((id) => [id, document.getElementById(id)]));

let liveCount = null;
let blankCount = null;
let round = 1;
let game = null;
let history = [];
let modalState = null;
let returnFocus = null;
let activeDonation = null;

const GITHUB_PROJECT_URL = 'https://github.com/LERSIA7013/buckshot-tracker';
const donationQrImages = {
  alipay: './QRCode/支付宝收款码.jpg',
  wechat: './QRCode/微信赞赏码.jpg',
};

const translations = {
  zh: {
    pageTitle: '恶魔轮盘 · 子弹记录',
    metaDescription: '恶魔轮盘手机端子弹记录与概率工具',
    gameTitle: '恶魔轮盘',
    languageSelector: '语言',
    loadAmmo: '装填弹药',
    maxShells: `最多 ${MAX_SHELLS} 发`,
    live: '实弹',
    blank: '空包弹',
    notSelected: '未选择',
    selectLiveCount: '选择实弹数量',
    selectBlankCount: '选择空包弹数量',
    currentLoad: '当前装填',
    setupSelectPrompt: '请选择实弹和空包弹数量',
    setupNeedOne: '至少需要 1 发子弹',
    setupSummary: '实弹 {live} · 空包弹 {blank} · 共 {total}',
    startTracking: '开始记录',
    noPersistence: '不保存数据 · 刷新后重新开始',
    roundPrefix: '第',
    roundSuffix: '把',
    githubProject: 'GitHub 项目',
    alipayDonation: '支付宝赞赏',
    wechatDonation: '微信支付赞赏',
    undoAria: '撤销上一步',
    undo: '撤销',
    nextRoundAria: '进入下一把',
    nextRound: '下一把',
    closeQr: '关闭赞赏码',
    qrPending: '赞赏码待上传',
    scanSupport: '扫码支持开发',
    donationTitleAlipay: '支付宝赞赏',
    donationTitleWechat: '微信支付赞赏',
    donationAltAlipay: '支付宝赞赏码',
    donationAltWechat: '微信赞赏码',
    nextShellProbability: '下一发概率',
    remainingCaption: '剩余：',
    remainingDetail: '实弹 {live} · 空包弹 {blank}',
    shellSequence: '子弹顺序',
    slotsAria: '子弹顺序记录',
    chamberWaiting: '等待记录',
    chamberComplete: '装填已完成',
    chamberPending: '第 {number} 发待记录',
    chamberRevealed: '手机已揭示：{type}',
    fireLive: '下一发是实弹',
    fireBlank: '下一发是空包弹',
    items: '道具',
    unlimited: '不限次数',
    phone: '一次性手机',
    phoneDesc: '揭示指定位置',
    inverter: '逆转器',
    inverterDesc: '切换当前子弹',
    completionMessage: '本把 {total}已全部记录。可撤销上一步，或进入下一把。',
    countButtonAria: '{type} {count}',
    countButtonTitle: '{count}',
    unavailableTitle: `选择后总数会超过 ${MAX_SHELLS} 发（另一类已选 {other}）`,
    slotUnknown: '第 {number} 发，未知{suffix}',
    slotKnown: '第 {number} 发，{type}{suffix}',
    slotCurrentSuffix: '，当前待击发',
    slotFiredSuffix: '，已击发',
    phoneTitle: '一次性手机',
    phoneDescription: '从当前待击发开始数，选择要揭示的位置和子弹类型。不会击发或推进顺序。',
    selectPosition: '选择子弹位置',
    remainingPositionAria: '剩余第 {position} 发',
    revealedPositionSuffix: '，已揭示为{type}',
    selectShellType: '选择子弹类型',
    cancel: '取消',
    confirmReveal: '确认揭示',
    phoneRevealed: '手机已揭示剩余第 {position} 发为{type}。',
    phoneRevealError: '无法揭示该子弹：位置可能超出剩余顺序，或该位置已揭示为其他类型。',
    inverterTitle: '逆转器',
    inverterDescription: '确认后自动反转当前待击发子弹，不会击发或推进顺序。',
    confirmInvert: '确认逆转',
    inverterResult: '已逆转当前子弹。',
    inverterError: '无法逆转当前子弹。',
    nextTitle: '进入下一把？',
    nextDescription: '当前装填已有记录。进入下一把会清空本把记录，并重新选择子弹数量。',
    continueRecording: '继续记录',
    confirmNext: '进入下一把',
    recordedLive: '已记录一发实弹。',
    recordedBlank: '已记录一发空包弹。',
    fireLiveError: '无法记录实弹：当前子弹已被揭示为其他类型，或剩余实弹不足。',
    fireBlankError: '无法记录空包弹：当前子弹已被揭示为其他类型，或剩余空包弹不足。',
    undoMessage: '已撤销上一步记录或道具操作。',
    githubNotCreated: 'GitHub 项目尚未创建。',
  },
  en: {
    pageTitle: 'Buckshot Roulette · Shell Tracker',
    metaDescription: 'Mobile shell tracker and probability tool for Buckshot Roulette',
    gameTitle: 'Buckshot Roulette',
    languageSelector: 'Language',
    loadAmmo: 'Load Ammo',
    maxShells: `Up to ${MAX_SHELLS} shells`,
    live: 'Live',
    blank: 'Blank',
    notSelected: 'Not selected',
    selectLiveCount: 'Select live shell count',
    selectBlankCount: 'Select blank shell count',
    currentLoad: 'Current load',
    setupSelectPrompt: 'Select live and blank shell counts',
    setupNeedOne: 'Select at least 1 shell',
    setupSummary: 'Live {live} · Blank {blank} · Total {total}',
    startTracking: 'Start Tracking',
    noPersistence: 'No data saved · Refresh to restart',
    roundPrefix: 'Round',
    roundSuffix: '',
    githubProject: 'GitHub Project',
    alipayDonation: 'Alipay',
    wechatDonation: 'WeChat Pay',
    undoAria: 'Undo last action',
    undo: 'Undo',
    nextRoundAria: 'Start next round',
    nextRound: 'Next Round',
    closeQr: 'Close QR code',
    qrPending: 'QR code coming soon',
    scanSupport: 'Scan to support development',
    donationTitleAlipay: 'Alipay Donation',
    donationTitleWechat: 'WeChat Pay Donation',
    donationAltAlipay: 'Alipay donation QR code',
    donationAltWechat: 'WeChat Pay donation QR code',
    nextShellProbability: 'Next Shell Probability',
    remainingCaption: 'Left:',
    remainingDetail: 'Live {live} · Blank {blank}',
    shellSequence: 'Shell Sequence',
    slotsAria: 'Shell sequence record',
    chamberWaiting: 'Waiting',
    chamberComplete: 'Load complete',
    chamberPending: 'Shell {number} awaiting record',
    chamberRevealed: 'Phone revealed: {type}',
    fireLive: 'Next shell is live',
    fireBlank: 'Next shell is blank',
    items: 'Items',
    unlimited: 'Unlimited',
    phone: 'Disposable Phone',
    phoneDesc: 'Reveal a chosen slot',
    inverter: 'Inverter',
    inverterDesc: 'Invert current shell',
    completionMessage: 'All {total} recorded. Undo the last action or start the next round.',
    countButtonAria: '{type} {count}',
    countButtonTitle: '{count}',
    unavailableTitle: `Total would exceed ${MAX_SHELLS} shells ({other} in the other category)`,
    slotUnknown: 'Shell {number}, unknown{suffix}',
    slotKnown: 'Shell {number}, {type}{suffix}',
    slotCurrentSuffix: ', current',
    slotFiredSuffix: ', fired',
    phoneTitle: 'Disposable Phone',
    phoneDescription: 'Count from the current shell, choose a position and shell type to reveal. This does not fire or advance the sequence.',
    selectPosition: 'Choose a shell position',
    remainingPositionAria: 'Remaining shell {position}',
    revealedPositionSuffix: ', revealed as {type}',
    selectShellType: 'Choose shell type',
    cancel: 'Cancel',
    confirmReveal: 'Confirm Reveal',
    phoneRevealed: 'Phone revealed remaining shell {position} as {type}.',
    phoneRevealError: 'Cannot reveal this shell: the position may be outside the remaining sequence or already revealed as another type.',
    inverterTitle: 'Inverter',
    inverterDescription: 'Confirm to automatically invert the current shell. This does not fire or advance the sequence.',
    confirmInvert: 'Confirm Inversion',
    inverterResult: 'Inverted the current shell.',
    inverterError: 'Cannot invert the current shell.',
    nextTitle: 'Start Next Round?',
    nextDescription: 'This load has records. Starting the next round clears them and returns to ammo selection.',
    continueRecording: 'Keep Recording',
    confirmNext: 'Next Round',
    recordedLive: 'Recorded one live shell.',
    recordedBlank: 'Recorded one blank shell.',
    fireLiveError: 'Cannot record live: the current shell was revealed as another type, or no live shells remain.',
    fireBlankError: 'Cannot record blank: the current shell was revealed as another type, or no blank shells remain.',
    undoMessage: 'Undid the last record or item action.',
    githubNotCreated: 'GitHub project has not been created.',
  },
};

let currentLanguage = 'zh';

function t(key, variables = {}) {
  const template = translations[currentLanguage][key] ?? translations.zh[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(variables[name] ?? ''));
}

function shellsText(count) {
  return currentLanguage === 'zh' ? `${count} 发` : `${count} ${count === 1 ? 'shell' : 'shells'}`;
}

function typeText(type) {
  return t(type);
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function pulse(element, keyframes, options = {}) {
  if (!element || reducedMotion.matches || typeof element.animate !== 'function') return;
  element.getAnimations().forEach((animation) => animation.cancel());
  element.animate(keyframes, { duration: 260, easing: 'ease-out', ...options });
}

function updateText(element, text, keyframes) {
  if (element.textContent === text) return;
  element.textContent = text;
  if (keyframes) pulse(element, keyframes);
}

function applyStaticTranslations() {
  document.documentElement.lang = currentLanguage === 'zh' ? 'zh-CN' : 'en';
  document.title = t('pageTitle');
  document.querySelector('meta[name="description"]').content = t('metaDescription');

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
    element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((element) => {
    element.title = t(element.dataset.i18nTitle);
  });
  document.querySelectorAll('[data-language]').forEach((button) => {
    const selected = button.dataset.language === currentLanguage;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function setLanguage(language) {
  currentLanguage = language;
  applyStaticTranslations();
  renderSetup();
  if (game) renderTracker();
}

function shellMarkup(type) {
  return `<span class="mini-shell ${type}" aria-hidden="true"></span>`;
}

function renderSetup() {
  const total = (liveCount ?? 0) + (blankCount ?? 0);

  for (const [container, selected, other, type] of [
    [elements['live-options'], liveCount, blankCount ?? 0, 'live'],
    [elements['blank-options'], blankCount, liveCount ?? 0, 'blank'],
  ]) {
    const buttons = [...container.querySelectorAll('button')];
    buttons.forEach((button, count) => {
      const unavailable = count !== selected && total - (selected ?? 0) + count > MAX_SHELLS;
      button.disabled = unavailable;
      button.classList.toggle('selected', selected === count);
      button.setAttribute('aria-pressed', String(selected === count));
      button.setAttribute('aria-label', t('countButtonAria', { type: typeText(type), count: shellsText(count) }));
      button.title = unavailable
        ? t('unavailableTitle', { other: shellsText(other) })
        : t('countButtonTitle', { count: shellsText(count) });
    });
  }

  updateText(elements['live-count-label'], liveCount === null ? t('notSelected') : shellsText(liveCount), [
    { opacity: 0.45, transform: 'translateY(2px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ]);
  updateText(elements['blank-count-label'], blankCount === null ? t('notSelected') : shellsText(blankCount), [
    { opacity: 0.45, transform: 'translateY(2px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ]);
  updateText(elements['setup-summary'], liveCount === null || blankCount === null
    ? t('setupSelectPrompt')
    : total < 1
      ? t('setupNeedOne')
      : t('setupSummary', {
        live: shellsText(liveCount),
        blank: shellsText(blankCount),
        total: shellsText(total),
      }), [
    { opacity: 0.45, transform: 'translateY(2px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ]);
  elements['start-button'].disabled = liveCount === null || blankCount === null || total < 1 || total > MAX_SHELLS;
}

function renderSlots() {
  elements.slots.style.setProperty('--slot-count', game.total);

  if (elements.slots.childElementCount !== game.total) {
    elements.slots.replaceChildren();
    for (let index = 0; index < game.total; index += 1) {
      const shell = document.createElement('div');
      shell.className = 'slot';
      shell.dataset.index = String(index);
      elements.slots.append(shell);
    }
  }

  [...elements.slots.children].forEach((shell, index) => {
    const slot = game.slots[index];
    shell.className = `slot ${slot}`;
    if (index < game.currentIndex) shell.classList.add('fired');
    if (index === game.currentIndex) shell.classList.add('current');

    const suffix = index < game.currentIndex
      ? t('slotFiredSuffix')
      : index === game.currentIndex
        ? t('slotCurrentSuffix')
        : '';
    const label = slot === 'unknown'
      ? t('slotUnknown', { number: index + 1, suffix })
      : t('slotKnown', { number: index + 1, type: typeText(slot), suffix });
    shell.setAttribute('aria-label', label);
    shell.title = label;
    if (shell.dataset.type !== slot) {
      shell.dataset.type = slot;
      shell.innerHTML = slot === 'unknown' ? '?' : shellMarkup(slot);
    }
  });
}

function renderTracker(message = '') {
  if (!game) return;

  const complete = game.currentIndex >= game.total;
  const probability = getProbability(game);
  const livePercent = probability ? Math.round(probability.live * 100) : null;
  const blankPercent = probability ? 100 - livePercent : null;
  const currentSlot = complete ? null : game.slots[game.currentIndex];

  elements['round-number'].textContent = String(round);
  elements['remaining-label'].setAttribute('aria-label', t('remainingDetail', {
    live: shellsText(game.remainingLive),
    blank: shellsText(game.remainingBlank),
  }));
  updateText(elements['remaining-live'], String(game.remainingLive), [
    { opacity: 0.55, transform: 'translateY(2px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ]);
  updateText(elements['remaining-blank'], String(game.remainingBlank), [
    { opacity: 0.55, transform: 'translateY(2px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ]);
  elements['remaining-live'].closest('.remaining-type').classList.toggle('empty', game.remainingLive === 0);
  elements['remaining-blank'].closest('.remaining-type').classList.toggle('empty', game.remainingBlank === 0);
  updateText(elements['live-percent'], livePercent === null ? '—' : `${livePercent}%`, [
    { transform: 'scale(1)' },
    { transform: 'scale(1.12)' },
    { transform: 'scale(1)' },
  ]);
  updateText(elements['blank-percent'], blankPercent === null ? '—' : `${blankPercent}%`, [
    { transform: 'scale(1)' },
    { transform: 'scale(1.12)' },
    { transform: 'scale(1)' },
  ]);
  elements['live-bar'].style.width = `${livePercent ?? 0}%`;
  elements['blank-bar'].style.width = `${blankPercent ?? 0}%`;
  updateText(elements['chamber-status'], complete
    ? t('chamberComplete')
    : currentSlot === 'unknown'
      ? t('chamberPending', { number: game.currentIndex + 1 })
      : t('chamberRevealed', { type: typeText(currentSlot) }), [
    { opacity: 0.4, transform: 'translateY(2px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ]);
  elements['undo-button'].disabled = history.length === 0;

  elements['fire-live'].disabled = complete || (currentSlot === 'blank') || (currentSlot !== 'live' && game.remainingLive === 0);
  elements['fire-blank'].disabled = complete || (currentSlot === 'live') || (currentSlot !== 'blank' && game.remainingBlank === 0);
  elements['phone-button'].disabled = complete;
  elements['inverter-button'].disabled = complete;
  updateText(elements['tracker-message'], complete
    ? t('completionMessage', { total: shellsText(game.total) })
    : message, [
    { opacity: 0, transform: 'translateY(4px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ]);

  renderSlots();
}

function showView(view) {
  closeDonation();
  elements['setup-view'].hidden = view !== 'setup';
  elements['tracker-view'].hidden = view !== 'tracker';
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function closeDonation(restoreFocus = false) {
  const type = activeDonation;
  elements['donation-popover'].hidden = true;
  elements['alipay-button'].setAttribute('aria-expanded', 'false');
  elements['wechat-button'].setAttribute('aria-expanded', 'false');
  activeDonation = null;
  if (restoreFocus && type) {
    elements[type === 'alipay' ? 'alipay-button' : 'wechat-button'].focus();
  }
}

function openDonation(type) {
  if (activeDonation === type) {
    closeDonation(true);
    return;
  }

  activeDonation = type;
  const isAlipay = type === 'alipay';
  const source = donationQrImages[type];
  const image = elements['donation-qr-image'];
  const placeholder = elements['donation-qr-placeholder'];

  elements['donation-title'].textContent = isAlipay ? t('donationTitleAlipay') : t('donationTitleWechat');
  elements['donation-qr-image'].alt = isAlipay ? t('donationAltAlipay') : t('donationAltWechat');
  image.hidden = !source;
  placeholder.hidden = Boolean(source);
  if (source && image.getAttribute('src') !== source) image.src = source;

  elements['alipay-button'].setAttribute('aria-expanded', String(isAlipay));
  elements['wechat-button'].setAttribute('aria-expanded', String(!isAlipay));
  elements['donation-popover'].hidden = false;
}

function applyTransition(transition, message) {
  const nextGame = transition(game);
  history.push(cloneGame(game));
  game = nextGame;
  renderTracker(message);
}

function createCountButtons(container, type) {
  for (let count = 0; count <= MAX_SHELLS; count += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `count-button ${type}`;
    button.textContent = String(count);
    button.setAttribute('aria-label', t('countButtonAria', { type: typeText(type), count: shellsText(count) }));
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      if (type === 'live') liveCount = count;
      else blankCount = count;
      renderSetup();
    });
    container.append(button);
  }
}

function closeModal() {
  elements['modal-root'].hidden = true;
  elements['modal-root'].replaceChildren();
  modalState = null;
  if (returnFocus instanceof HTMLElement) returnFocus.focus();
  returnFocus = null;
}

function openModal(markup, state, focusSelector = 'button') {
  returnFocus = document.activeElement;
  modalState = state;
  elements['modal-root'].innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">${markup}</section>`;
  elements['modal-root'].hidden = false;
  elements['modal-root'].querySelector(focusSelector)?.focus();
}

function openPhoneModal() {
  const remaining = game.total - game.currentIndex;
  const positions = Array.from({ length: remaining }, (_, index) => {
    const shell = game.slots[game.currentIndex + index];
    const revealedSuffix = shell === 'unknown' ? '' : t('revealedPositionSuffix', { type: typeText(shell) });
    const ariaLabel = `${t('remainingPositionAria', { position: index + 1 })}${revealedSuffix}`;
    return `<button class="position-button" type="button" data-position="${index + 1}" aria-pressed="false" aria-label="${ariaLabel}">${index + 1}</button>`;
  }).join('');

  openModal(`
    <div class="modal-heading">
      <p class="eyebrow">DISPOSABLE PHONE</p>
      <h2 id="modal-title">${t('phoneTitle')}</h2>
      <p class="modal-description">${t('phoneDescription')}</p>
    </div>
    <div class="position-grid" role="group" aria-label="${t('selectPosition')}">${positions}</div>
    <div class="modal-choices" role="group" aria-label="${t('selectShellType')}">
      <button class="modal-choice live" type="button" data-type="live" aria-pressed="false"><span class="shell-icon live" aria-hidden="true"></span>${t('live')}</button>
      <button class="modal-choice blank" type="button" data-type="blank" aria-pressed="false"><span class="shell-icon blank" aria-hidden="true"></span>${t('blank')}</button>
    </div>
    <div class="modal-actions">
      <button class="modal-action" type="button" data-action="cancel">${t('cancel')}</button>
      <button class="modal-action confirm" type="button" data-action="confirm" disabled>${t('confirmReveal')}</button>
    </div>
  `, { kind: 'phone', position: null, type: null });
}

function openInverterModal() {
  openModal(`
    <div class="modal-heading">
      <p class="eyebrow">INVERTER</p>
      <h2 id="modal-title">${t('inverterTitle')}</h2>
      <p class="modal-description">${t('inverterDescription')}</p>
    </div>
    <div class="modal-actions">
      <button class="modal-action" type="button" data-action="cancel">${t('cancel')}</button>
      <button class="modal-action confirm" type="button" data-action="confirm">${t('confirmInvert')}</button>
    </div>
  `, { kind: 'inverter' });
}

function openNextRoundModal() {
  openModal(`
    <div class="modal-heading">
      <p class="eyebrow">NEXT LOAD</p>
      <h2 id="modal-title">${t('nextTitle')}</h2>
      <p class="modal-description">${t('nextDescription')}</p>
    </div>
    <div class="modal-actions">
      <button class="modal-action" type="button" data-action="cancel">${t('continueRecording')}</button>
      <button class="modal-action danger" type="button" data-action="next">${t('confirmNext')}</button>
    </div>
  `, { kind: 'next' });
}

function nextRound() {
  closeModal();
  round += 1;
  game = null;
  history = [];
  liveCount = null;
  blankCount = null;
  renderSetup();
  showView('setup');
}

function handleModalClick(event) {
  const button = event.target.closest('button');
  if (!button || !modalState) return;

  if (button.dataset.action === 'cancel') {
    closeModal();
    return;
  }

  if (button.dataset.action === 'next') {
    nextRound();
    return;
  }

  if (button.dataset.action === 'confirm') {
    if (modalState.kind === 'phone') {
      const { position, type } = modalState;
      if (position === null || type === null) return;
      try {
        applyTransition((current) => revealShell(current, position, type), t('phoneRevealed', { position, type: typeText(type) }));
        closeModal();
      } catch {
        elements['modal-root'].querySelector('.modal-description').textContent = t('phoneRevealError');
      }
      return;
    }

    if (modalState.kind === 'inverter') {
      try {
        applyTransition((current) => invertShell(current), t('inverterResult'));
        closeModal();
      } catch {
        elements['modal-root'].querySelector('.modal-description').textContent = t('inverterError');
      }
    }
    return;
  }

  if (button.dataset.position) {
    modalState.position = Number(button.dataset.position);
    elements['modal-root'].querySelectorAll('[data-position]').forEach((option) => {
      const selected = option === button;
      option.classList.toggle('selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
  }

  if (button.dataset.type) {
    modalState.type = button.dataset.type;
    elements['modal-root'].querySelectorAll('[data-type]').forEach((option) => {
      const selected = option === button;
      option.classList.toggle('selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
  }

  const confirm = elements['modal-root'].querySelector('[data-action="confirm"]');
  if (confirm && modalState.kind === 'phone') {
    confirm.disabled = modalState.position === null || modalState.type === null;
  }
}

createCountButtons(elements['live-options'], 'live');
createCountButtons(elements['blank-options'], 'blank');
setLanguage('zh');

document.querySelectorAll('[data-language]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.language));
});

elements['start-button'].addEventListener('click', () => {
  game = createGame(liveCount, blankCount);
  history = [];
  renderTracker();
  showView('tracker');
});

elements['github-button'].addEventListener('click', () => {
  if (!GITHUB_PROJECT_URL) {
    renderTracker(t('githubNotCreated'));
    return;
  }
  window.open(GITHUB_PROJECT_URL, '_blank', 'noopener,noreferrer');
});

elements['alipay-button'].addEventListener('click', () => openDonation('alipay'));
elements['wechat-button'].addEventListener('click', () => openDonation('wechat'));
elements['donation-close'].addEventListener('click', () => closeDonation(true));

document.addEventListener('click', (event) => {
  if (!activeDonation) return;
  if (elements['donation-popover'].contains(event.target)) return;
  if (event.target instanceof Element && event.target.closest('[data-donation]')) return;
  closeDonation();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activeDonation && !modalState) closeDonation(true);
});

elements['undo-button'].addEventListener('click', () => {
  if (history.length === 0) return;
  game = history.pop();
  renderTracker(t('undoMessage'));
});

elements['next-button'].addEventListener('click', () => {
  if (history.length > 0) openNextRoundModal();
  else nextRound();
});

elements['fire-live'].addEventListener('click', () => {
  try {
    applyTransition((current) => fireShell(current, 'live'), t('recordedLive'));
  } catch {
    renderTracker(t('fireLiveError'));
  }
});

elements['fire-blank'].addEventListener('click', () => {
  try {
    applyTransition((current) => fireShell(current, 'blank'), t('recordedBlank'));
  } catch {
    renderTracker(t('fireBlankError'));
  }
});

elements['phone-button'].addEventListener('click', openPhoneModal);
elements['inverter-button'].addEventListener('click', openInverterModal);
elements['modal-root'].addEventListener('click', (event) => {
  if (event.target === elements['modal-root']) closeModal();
  else handleModalClick(event);
});

document.addEventListener('keydown', (event) => {
  if (!modalState) return;
  if (event.key === 'Escape') {
    closeModal();
    return;
  }

  if (event.key !== 'Tab') return;
  const focusable = [...elements['modal-root'].querySelectorAll('button:not(:disabled)')];
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
