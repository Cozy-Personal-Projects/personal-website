type DiscordActivity = {
  source: string;
  name: string;
  type: number;
  details: string;
  state: string;
  url: string;
  image: string;
  smallImage: string;
  imageText: string;
  smallImageText: string;
  emoji: string;
  emojiImage: string;
  timestamps: { start: number | null; end: number | null };
  partySize: number[];
  buttons: { label: string; url: string }[];
};
type DiscordStatus = { status: string; activities: DiscordActivity[] } | null;
const statusCard = document.querySelector<HTMLElement>('.status-card');
if (!statusCard?.dataset.ui) throw new Error('Discord widget configuration is missing');
const gameIconStroke = 1.8;
const statusUi = JSON.parse(statusCard.dataset.ui) as {
  labels: Record<string, string>;
  fireLines: Record<string, string>;
  activityKinds: Record<number, string>;
  progressValueText: string;
  progressLabel: string;
  unknownActivityKind: string;
  partyCount: string;
  remainingTime: string;
  elapsedTime: string;
  openStream: string;
  onDiscord: string;
  noActivity: string;
  unavailableStatus: string;
  unavailableActivity: string;
};
const discordStatus = document.getElementById('discord-status') as HTMLElement | null;
const fireLine = document.getElementById('fire-line');
const campfireScene = statusCard.closest<HTMLElement>('.hero');
const discordStatusIcon = document.getElementById('discord-status-icon') as HTMLElement | null;
const discordActivities = document.getElementById('discord-activities') as HTMLElement | null;
const statusLabels = statusUi.labels;
const activityLabels = statusUi.activityKinds;
const statusRefreshInterval = 60_000;
const songTransitionRefreshInterval = 3000;
const songTransitionRetries = 4;
// How long to wait before trying again if it hasn't worked even once.
const firstRetryInterval = 15_000;
const requestTimeout = 10_000;
// Discord doesn't always have a game's icon ready right away, so it's asked for a few more times.
const iconRetryInterval = 20_000;
const iconRetries = 3;
const formatUiText = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, () => value), template);

function appendText(parent: HTMLElement, className: string, value: string) {
  if (!value) return;
  const element = document.createElement('p');
  element.className = className;
  element.textContent = value;
  parent.append(element);
}

function formatProgressTimestamp(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedSeconds = String(seconds).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${paddedSeconds}`
    : `${minutes}:${paddedSeconds}`;
}

// Moves the fire along the stick at the song's own pace. One animation spans the whole song, so
// it never ticks; it's only corrected when it no longer matches, such as after a skip.
const burns = new WeakMap<HTMLElement, Animation>();
const canBurnSmoothly = 'registerProperty' in CSS
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function syncBurn(progress: HTMLElement, elapsed: number, duration: number) {
  progress.style.setProperty('--progress', String((elapsed / duration) * 100));
  if (!canBurnSmoothly) return;
  let burn = burns.get(progress);
  if (!burn || burn.effect?.getTiming().duration !== duration) {
    burn?.cancel();
    burn = progress.animate({ '--progress': ['0', '100'] }, { duration, fill: 'both' });
    burns.set(progress, burn);
    burn.currentTime = elapsed;
  } else if (Math.abs(Number(burn.currentTime) - elapsed) > 250) {
    burn.currentTime = elapsed;
  }
}

function formatDuration(milliseconds: number, roundUp = false) {
  const minutes = Math.max(0, Math[roundUp ? 'ceil' : 'floor'](milliseconds / 60000));
  if (minutes === 0) return '<1m';
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
  return [hours && `${hours}h`, rest && `${rest}m`].filter(Boolean).join(' ');
}

/** "For 12m" or "Ends in 5m", for things that don't have both a start and an end. */
function describeTime({ start, end }: { start: number | null; end: number | null }) {
  const now = Date.now();
  if (start !== null && end !== null && end > start) return '';
  if (end !== null && end > now) return formatUiText(statusUi.remainingTime, { duration: formatDuration(end - now, true) });
  if (start !== null && start <= now) return formatUiText(statusUi.elapsedTime, { duration: formatDuration(now - start) });
  return '';
}

/** Keeps every time on the note right, between one status update and the next. */
function updateTimes() {
  if (!discordActivities || document.visibilityState === 'hidden') return;
  discordActivities.querySelectorAll<HTMLElement>('.activity-time').forEach((element) => {
    const { start, end } = element.dataset;
    const text = describeTime({ start: start ? Number(start) : null, end: end ? Number(end) : null });
    if (text && element.textContent !== text) element.textContent = text;
  });
  discordActivities.querySelectorAll<HTMLElement>('.activity-progress').forEach((progress) => {
    const start = Number(progress.dataset.start);
    const end = Number(progress.dataset.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;

    const duration = end - start;
    const elapsed = Math.min(duration, Math.max(0, Date.now() - start));
    const value = (elapsed / duration) * 100;
    const percentage = Math.floor(value);
    syncBurn(progress, elapsed, duration);
    const currentTime = formatProgressTimestamp(elapsed);
    const totalTime = formatProgressTimestamp(duration);
    const currentLabel = progress.parentElement?.querySelector<HTMLElement>('.activity-progress-current');
    const totalLabel = progress.parentElement?.querySelector<HTMLElement>('.activity-progress-total');
    if (currentLabel) currentLabel.textContent = currentTime;
    if (totalLabel) totalLabel.textContent = totalTime;
    progress.setAttribute('aria-valuenow', String(percentage));
    progress.setAttribute('aria-valuetext', formatUiText(statusUi.progressValueText, {
      current: currentTime,
      total: totalTime,
      percent: String(percentage),
    }));
  });
}

function createGameFallbackIcon() {
  const namespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(namespace, 'svg');
  icon.classList.add('activity-game-fallback');
  icon.setAttribute('viewBox', '0 0 32 26');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', String(gameIconStroke));
  icon.setAttribute('stroke-linecap', 'round');
  icon.setAttribute('stroke-linejoin', 'round');
  icon.setAttribute('aria-hidden', 'true');

  const controller = document.createElementNS(namespace, 'path');
  controller.setAttribute('d', 'M9 4h14a6 6 0 0 1 5.9 4.9l1.6 9.2a3.6 3.6 0 0 1-6.2 3L21 17.5H11l-3.3 3.6a3.6 3.6 0 0 1-6.2-3l1.6-9.2A6 6 0 0 1 9 4Z');
  icon.append(controller);

  const dpad = document.createElementNS(namespace, 'path');
  dpad.setAttribute('d', 'M10.3 8v5.4M7.6 10.7H13');
  icon.append(dpad);

  for (const [cx, cy] of [[23.4, 9.3], [20, 12.1]]) {
    const button = document.createElementNS(namespace, 'circle');
    button.setAttribute('cx', String(cx));
    button.setAttribute('cy', String(cy));
    button.setAttribute('r', '0.6');
    icon.append(button);
  }

  return icon;
}

function createActivity(activity: DiscordActivity) {
  const item = document.createElement('article');
  item.className = 'activity-item';
  item.dataset.kind = activity.type === 4 ? 'custom' : activity.source;

  const art = document.createElement('div');
  art.className = 'activity-art';
  const isGameActivity = activity.type === 0;
  const artImage = activity.image || (activity.type === 4 ? '' : activity.emojiImage);
  art.hidden = !artImage && !isGameActivity;
  item.classList.toggle('no-art', art.hidden);
  if (!artImage && isGameActivity) art.append(createGameFallbackIcon());
  if (artImage) {
    const image = document.createElement('img');
    image.src = artImage;
    image.alt = '';
    image.loading = 'lazy';
    if (activity.imageText || activity.emojiImage) image.title = activity.imageText || activity.emoji;
    image.addEventListener('error', () => {
      if (isGameActivity) {
        art.replaceChildren(createGameFallbackIcon());
      } else {
        art.hidden = true;
        item.classList.add('no-art');
      }
    }, { once: true });
    art.append(image);
    if (activity.smallImage && activity.smallImage !== activity.image) {
      const smallImage = document.createElement('img');
      smallImage.className = 'activity-art-small';
      smallImage.src = activity.smallImage;
      smallImage.alt = '';
      smallImage.loading = 'lazy';
      if (activity.smallImageText) smallImage.title = activity.smallImageText;
      smallImage.addEventListener('error', () => smallImage.remove(), { once: true });
      art.append(smallImage);
    }
  }

  const copy = document.createElement('div');
  copy.className = 'activity-copy';
  const heading = document.createElement('div');
  heading.className = 'activity-heading';
  const kind = document.createElement('span');
  kind.className = 'activity-kind';
  kind.textContent = activityLabels[activity.type] ?? statusUi.unknownActivityKind;
  const name = document.createElement('strong');
  name.className = 'activity-name';
  // A custom status can be only an emoji, without any words.
  const customStatus = [activity.emojiImage ? '' : activity.emoji, activity.state || activity.details].filter(Boolean).join(' ');
  name.textContent = activity.type === 4 && (customStatus || activity.emojiImage) ? customStatus : activity.name;
  if (activity.type === 4 && activity.emojiImage) {
    const emojiImage = document.createElement('img');
    emojiImage.className = 'activity-emoji';
    emojiImage.src = activity.emojiImage;
    // Next to words it's decoration. On its own, it's all there is to read.
    emojiImage.alt = customStatus ? '' : activity.emoji;
    emojiImage.addEventListener('error', () => {
      if (customStatus) emojiImage.remove();
      else emojiImage.replaceWith(activity.emoji);
    }, { once: true });
    // Part of the text, so long statuses wrap around it like they do on Discord.
    name.prepend(emojiImage);
  }
  heading.append(kind, name);
  copy.append(heading);

  if (activity.type !== 4) {
    appendText(copy, 'activity-detail', activity.details);
    // Singles share their name with the album, so don't say it twice.
    const isRepeatedAlbum = activity.source === 'spotify' && activity.state === activity.name;
    if (!isRepeatedAlbum) appendText(copy, 'activity-detail', activity.state);
  } else {
    appendText(copy, 'activity-detail', activity.details);
  }

  const metadata: string[] = [];
  if (activity.partySize.length >= 2 && activity.partySize[1] > 0) {
    metadata.push(formatUiText(statusUi.partyCount, {
      current: String(activity.partySize[0]),
      total: String(activity.partySize[1]),
    }));
  }
  const start = activity.timestamps.start;
  const end = activity.timestamps.end;
  const hasProgress = typeof start === 'number' && typeof end === 'number' && end > start;
  const buttonLinks: HTMLAnchorElement[] = [];
  activity.buttons.forEach((button) => {
    if (!button.url) {
      metadata.push(button.label);
      return;
    }
    try {
      const buttonUrl = new URL(button.url);
      if (buttonUrl.protocol !== 'https:') throw new Error('Unsupported activity button URL protocol');
      const link = document.createElement('a');
      link.className = 'activity-link';
      link.href = buttonUrl.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = button.label;
      buttonLinks.push(link);
    } catch {
      console.warn('Ignoring invalid Discord activity button URL');
    }
  });

  const time = describeTime(activity.timestamps);
  if (metadata.length || time) {
    const meta = document.createElement('p');
    meta.className = 'activity-meta';
    meta.textContent = metadata.join(' · ');
    if (time) {
      const timeText = document.createElement('span');
      timeText.className = 'activity-time';
      timeText.dataset.start = String(start ?? '');
      timeText.dataset.end = String(end ?? '');
      timeText.textContent = time;
      if (metadata.length) meta.append(' · ');
      meta.append(timeText);
    }
    copy.append(meta);
  }
  buttonLinks.forEach((link) => copy.append(link));

  if (activity.type === 1 && activity.url) {
    try {
      const streamUrl = new URL(activity.url);
      if (streamUrl.protocol === 'https:') {
        const link = document.createElement('a');
        link.className = 'activity-meta activity-link';
        link.href = streamUrl.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = statusUi.openStream;
        copy.append(link);
      }
    } catch {
      console.warn('Ignoring invalid Discord stream URL');
    }
  }

  if (art.hidden) item.append(copy);
  else item.append(art, copy);

  if (hasProgress) {
    const timeline = document.createElement('div');
    timeline.className = 'activity-timeline';
    const progress = document.createElement('div');
    progress.className = 'activity-progress';
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-label', formatUiText(statusUi.progressLabel, { name: activity.name }));
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', '100');
    progress.dataset.start = String(start);
    progress.dataset.end = String(end);
    const stick = document.querySelector<HTMLTemplateElement>('#burning-stick');
    if (stick) progress.append(stick.content.cloneNode(true));
    const timestamps = document.createElement('div');
    timestamps.className = 'activity-progress-times';
    const currentLabel = document.createElement('span');
    currentLabel.className = 'activity-progress-current';
    const totalLabel = document.createElement('span');
    totalLabel.className = 'activity-progress-total';
    timestamps.append(currentLabel, totalLabel);
    timeline.append(progress, timestamps);
    item.append(timeline);
  }

  return item;
}

// Songs keep their element when only the timing changes; the progress bar follows along.
function activityKey(activity: DiscordActivity) {
  const { start, end } = activity.timestamps;
  const hasProgress = typeof start === 'number' && typeof end === 'number';
  return JSON.stringify(hasProgress ? { ...activity, timestamps: null } : activity);
}

// Only touches what changed, so a new status doesn't restart the flames of a song that's still playing.
function renderActivities(container: HTMLElement, activities: DiscordActivity[]) {
  const previous = [...container.children] as HTMLElement[];
  const next = activities.map((activity) => {
    const key = activityKey(activity);
    const index = previous.findIndex((element) => element.dataset.key === key);
    const item = index >= 0 ? previous.splice(index, 1)[0] : createActivity(activity);
    item.dataset.key = key;
    const progress = item.querySelector<HTMLElement>('.activity-progress');
    if (progress) {
      progress.dataset.start = String(activity.timestamps.start);
      progress.dataset.end = String(activity.timestamps.end);
    }
    return item;
  });
  previous.forEach((element) => element.remove());
  next.forEach((item, index) => {
    if (container.children[index] !== item) container.insertBefore(item, container.children[index] ?? null);
  });
  updateTimes();
}

let lastRenderedPresence: string | null = null;
function renderDiscordStatus(presence: DiscordStatus) {
  if (!presence) throw new Error('Discord presence is unavailable');
  const presenceKey = JSON.stringify(presence);
  if (presenceKey === lastRenderedPresence) return;
  lastRenderedPresence = presenceKey;
  const status = statusLabels[presence.status] ? presence.status : 'offline';
  if (discordStatus) discordStatus.textContent = statusLabels[status];
  // The campfire burns higher or lower depending on this (see campfire.css).
  if (campfireScene) campfireScene.dataset.fire = status;
  if (fireLine) fireLine.textContent = statusUi.fireLines[status];
  if (discordStatusIcon) {
    discordStatusIcon.hidden = false;
    discordStatusIcon.setAttribute('aria-label', formatUiText(statusUi.onDiscord, { status: statusLabels[status] }));
    discordStatusIcon.querySelectorAll<SVGElement>('[data-status-icon]').forEach((icon) => {
      icon.style.display = icon.dataset.statusIcon === status ? '' : 'none';
    });
  }
  if (discordActivities) {
    if (presence.activities.length) {
      renderActivities(discordActivities, presence.activities);
    } else {
      const empty = document.createElement('p');
      empty.className = 'discord-activity';
      empty.textContent = statusUi.noActivity;
      discordActivities.replaceChildren(empty);
    }
  }
}

let statusRequest: Promise<void> | null = null;
let hasRenderedStatus = false;
let lastPresence: DiscordStatus = null;
let statusRefreshTimer = 0;
let transitionTrackKey = '';
let transitionRetriesRemaining = 0;
let gameWithoutIcon = '';
let iconRetriesRemaining = 0;

function scheduleStatusUpdate(presence: DiscordStatus) {
  window.clearTimeout(statusRefreshTimer);
  let delay = hasRenderedStatus ? statusRefreshInterval : firstRetryInterval;
  const spotify = presence?.activities.find((activity) =>
    activity.source === 'spotify' && typeof activity.timestamps.end === 'number',
  );

  if (spotify && typeof spotify.timestamps.end === 'number') {
    const trackKey = `${spotify.name}\u0000${spotify.details}\u0000${spotify.timestamps.start ?? ''}`;
    if (trackKey !== transitionTrackKey) {
      transitionTrackKey = trackKey;
      transitionRetriesRemaining = songTransitionRetries;
    }

    const timeUntilEnd = spotify.timestamps.end - Date.now();
    if (timeUntilEnd > 0) {
      delay = Math.min(delay, timeUntilEnd + 500);
    } else if (transitionRetriesRemaining > 0) {
      delay = songTransitionRefreshInterval;
      transitionRetriesRemaining -= 1;
    }
  } else {
    transitionTrackKey = '';
    transitionRetriesRemaining = 0;
  }

  const game = presence?.activities.find((activity) => activity.type === 0 && !activity.image)?.name ?? '';
  if (game !== gameWithoutIcon) {
    gameWithoutIcon = game;
    iconRetriesRemaining = iconRetries;
  }
  if (game && iconRetriesRemaining > 0) {
    iconRetriesRemaining -= 1;
    delay = Math.min(delay, iconRetryInterval);
  }

  statusRefreshTimer = window.setTimeout(updateStatus, Math.max(0, delay));
}

function updateStatus() {
  if (document.visibilityState === 'hidden' || statusRequest) return;
  window.clearTimeout(statusRefreshTimer);
  statusRequest = fetch('/api/status', { signal: AbortSignal.timeout(requestTimeout) })
    .then((response) => {
      if (!response.ok) throw new Error(`Status endpoint returned ${response.status}`);
      return response.json() as Promise<{ discord: DiscordStatus }>;
    })
    .then((data) => {
      renderDiscordStatus(data.discord);
      lastPresence = data.discord;
      hasRenderedStatus = true;
    })
    .catch((error: unknown) => {
      console.error('Discord status update failed', error);
      if (!hasRenderedStatus) {
        if (discordStatus) discordStatus.textContent = statusUi.unavailableStatus;
        // There's no status to show an icon for.
        if (discordStatusIcon) discordStatusIcon.hidden = true;
        if (fireLine) fireLine.textContent = '';
      }
      if (!hasRenderedStatus && discordActivities) {
        const errorMessage = document.createElement('p');
        errorMessage.className = 'discord-activity';
        errorMessage.textContent = statusUi.unavailableActivity;
        discordActivities.replaceChildren(errorMessage);
      }
    })
    .finally(() => {
      statusRequest = null;
      updateTimes();
      scheduleStatusUpdate(lastPresence);
    });
}

updateStatus();
window.setInterval(updateTimes, 1000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    updateStatus();
  }
  updateTimes();
});
