// 由IRATA开发
export function fireShell(game, type) {
  if (game.currentIndex >= game.total) {
    throw new RangeError('There are no shells left to fire.');
  }

  const currentSlot = game.slots[game.currentIndex];
  if (currentSlot !== 'unknown' && currentSlot !== type) {
    throw new RangeError(`The current shell was revealed as ${currentSlot}.`);
  }

  if (game.currentInverted) {
    if (type === 'live' && game.remainingBlank > 0) {
      const slots = [...game.slots];
      slots[game.currentIndex] = 'live';
      return {
        ...game,
        slots,
        currentIndex: game.currentIndex + 1,
        remainingBlank: game.remainingBlank - 1,
        currentInverted: false,
      };
    }

    if (type === 'blank' && game.remainingLive > 0) {
      const slots = [...game.slots];
      slots[game.currentIndex] = 'blank';
      return {
        ...game,
        slots,
        currentIndex: game.currentIndex + 1,
        remainingLive: game.remainingLive - 1,
        currentInverted: false,
      };
    }

    throw new RangeError('No opposite shell remains for the inverted current shell.');
  }

  if (type === 'live' && game.remainingLive > 0) {
    const slots = [...game.slots];
    slots[game.currentIndex] = 'live';
    return {
      ...game,
      slots,
      currentIndex: game.currentIndex + 1,
      remainingLive: game.remainingLive - 1,
    };
  }

  if (type === 'blank' && game.remainingBlank > 0) {
    const slots = [...game.slots];
    slots[game.currentIndex] = 'blank';
    return {
      ...game,
      slots,
      currentIndex: game.currentIndex + 1,
      remainingBlank: game.remainingBlank - 1,
    };
  }

  throw new RangeError(`No ${type} shell remains.`);
}

export function invertShell(game) {
  if (game.currentIndex >= game.total) {
    throw new RangeError('There are no shells left to invert.');
  }

  if (game.currentInverted) {
    return { ...game, currentInverted: false };
  }

  const currentSlot = game.slots[game.currentIndex];
  const slots = [...game.slots];

  if (currentSlot === 'live') {
    slots[game.currentIndex] = 'blank';
    return {
      ...game,
      slots,
      remainingLive: game.remainingLive - 1,
      remainingBlank: game.remainingBlank + 1,
    };
  }

  if (currentSlot === 'blank') {
    slots[game.currentIndex] = 'live';
    return {
      ...game,
      slots,
      remainingLive: game.remainingLive + 1,
      remainingBlank: game.remainingBlank - 1,
    };
  }

  if (game.remainingLive === 0) {
    slots[game.currentIndex] = 'live';
    return {
      ...game,
      slots,
      remainingLive: 1,
      remainingBlank: game.remainingBlank - 1,
    };
  }

  if (game.remainingBlank === 0) {
    slots[game.currentIndex] = 'blank';
    return {
      ...game,
      slots,
      remainingLive: game.remainingLive - 1,
      remainingBlank: 1,
    };
  }

  return { ...game, currentInverted: true };
}

export function revealShell(game, position, type) {
  if (type !== 'live' && type !== 'blank') {
    throw new RangeError('Phone reveal type must be live or blank.');
  }

  const remaining = game.total - game.currentIndex;
  if (!Number.isInteger(position) || position < 1 || position > remaining) {
    throw new RangeError('Phone position must be within the remaining shell sequence.');
  }

  const index = game.currentIndex + position - 1;
  if (game.slots[index] !== 'unknown' && game.slots[index] !== type) {
    throw new RangeError('That shell has already been revealed.');
  }

  const slots = [...game.slots];
  slots[index] = type;

  if (index === game.currentIndex && game.currentInverted) {
    if (type === 'live' && game.remainingBlank > 0) {
      return {
        ...game,
        slots,
        remainingLive: game.remainingLive + 1,
        remainingBlank: game.remainingBlank - 1,
        currentInverted: false,
      };
    }

    if (type === 'blank' && game.remainingLive > 0) {
      return {
        ...game,
        slots,
        remainingLive: game.remainingLive - 1,
        remainingBlank: game.remainingBlank + 1,
        currentInverted: false,
      };
    }

    throw new RangeError('Cannot reveal the inverted current shell.');
  }

  return { ...game, slots };
}

export function cloneGame(game) {
  return { ...game, slots: [...game.slots] };
}

export function getProbability(game) {
  if (game.currentIndex >= game.total) {
    return null;
  }

  const currentSlot = game.slots[game.currentIndex];
  if (currentSlot === 'live') {
    return { live: 1, blank: 0 };
  }
  if (currentSlot === 'blank') {
    return { live: 0, blank: 1 };
  }

  const futureSlots = game.slots.slice(game.currentIndex + 1);
  const knownFutureLive = futureSlots.filter((slot) => slot === 'live').length;
  const knownFutureBlank = futureSlots.filter((slot) => slot === 'blank').length;
  const unknownLive = game.remainingLive - knownFutureLive;
  const unknownBlank = game.remainingBlank - knownFutureBlank;
  const unknownTotal = unknownLive + unknownBlank;

  if (game.currentInverted) {
    return {
      live: unknownBlank / unknownTotal,
      blank: unknownLive / unknownTotal,
    };
  }

  return {
    live: unknownLive / unknownTotal,
    blank: unknownBlank / unknownTotal,
  };
}

export const MAX_SHELLS = 10;

export function createGame(live, blank) {
  const total = live + blank;

  if (!Number.isInteger(live) || !Number.isInteger(blank) || live < 0 || blank < 0 || total < 1 || total > MAX_SHELLS) {
    throw new RangeError(`Shell counts must add up to a number between 1 and ${MAX_SHELLS}.`);
  }

  return {
    total,
    currentIndex: 0,
    remainingLive: live,
    remainingBlank: blank,
    currentInverted: false,
    slots: Array.from({ length: total }, () => 'unknown'),
  };
}

