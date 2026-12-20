// Edit this file to customize the site's identity, copy, visuals, assets, and interaction timing.
// Keep rendering logic and component behavior in the Astro pages and stylesheets.

// Identity and contact details shown across the site.
const identity = {
  name: 'Cozy',
  discordName: 'cozyhq',
  discordId: '311167867297202186',
  discordProfile: 'https://discord.com/users/311167867297202186',
  email: 'cozyhqinquiries@gmail.com',
  language: 'en',
  location: 'Romania',
  studentStatus: '17, Student @ High school',
};

// Labels and site copy. Edit the matching section to change visible wording.
const pageText = {
  pageTitle: 'Cozy | Creative student from Romania',
  pageDescription: 'I\'m Cozy, a creative student from Romania. I sometimes make designs, game maps, games and other things I find interesting. Take a look at what I\'ve made.',
  navigation: {
    ariaLabel: 'Main',
    home: 'Home',
    about: 'About',
    designs: 'Designs',
    contact: 'Contact',
  },
  hero: {
    greetingPrefix: 'Hey, I\'m',
    lead: 'I was born in Romania. I enjoy making designs, game maps, games and other random things I find interesting. Most of it is for friends, some of it is freelance work, and some of it is just personal projects.',
    primaryAction: 'See what I\'ve made',
    secondaryAction: 'Message me',
    discordLabel: 'Find me on Discord',
    replyTimeLabel: 'Reply time',
    replyTime: 'Discord fast, email in a day',
    discordLink: 'Open Discord profile',
    scrollHint: 'scroll down for more information',
  },
  status: {
    cardLabel: 'Discord status and activities',
    checkingStatus: 'Checking status...',
    checkingActivity: 'Checking Discord activity...',
    checkingDiscordLabel: 'Checking Discord status',
    unavailableStatus: 'Status unavailable',
    unavailableActivity: 'Discord activity is currently unavailable',
    noActivity: 'No active Discord activity',
    progressValueText: '{current} of {total}, {percent}% complete',
    progressLabel: '{name} progress',
    unknownActivityKind: 'Activity',
    partyCount: '{current} of {total} in party',
    remainingTime: 'Ends in {duration}',
    elapsedTime: 'For {duration}',
    openStream: 'Open stream',
    onDiscord: '{status} on Discord',
    labels: {
      online: 'Online',
      idle: 'Idle',
      dnd: 'Do Not Disturb',
      offline: 'Offline',
    },
    activityKinds: {
      0: 'Playing',
      1: 'Streaming',
      2: 'Listening to',
      3: 'Watching',
      4: 'Custom status',
      5: 'Competing in',
    } as Record<number, string>,
  },
  about: {
    title: 'A bit about me',
    tagline: 'Student and creative, based in Romania.',
    paragraphs: [
      'I like making things and seeing them come together fully, whether that\'s a design, a game map or a small project I thought of randomly while walking or at 3 in the morning.',
      'Over the years I\'ve worked on UI/UX, logos, banners, game maps, card and board games, and even some games on Roblox. Some of it was for friends, some freelance work, and some just because I wanted to try learning something new.',
      'When I\'m not working on something, you\'ll probably find me on Discord, playing games or studying electrical engineering. I\'m even thinking of trying game development one day.',
      'I like learning new things and figuring out how stuff works. The best projects usually start with a random idea and get better as I work on them.',
    ],
  },
  projects: {
    title: 'Stuff I\'ve made',
    description: 'Projects I did for myself, for friends and for commissions over the years.',
    searchLabel: 'Search projects',
    searchPlaceholder: 'Search by name, type or year',
    emptyMessage: 'No projects match that search.',
    showMore: 'Show more projects',
    showFewer: 'Show fewer projects',
    moreComingSoon: 'More projects coming soon',
    viewImage: 'View {title} fullscreen',
    previewImage: 'Preview of {title}',
    lightboxCaption: '{title} ({current}/{total})',
    lightboxLabel: 'Image viewer',
    previousImage: 'Previous image',
    nextImage: 'Next image',
    closeImage: 'Close',
  },
  process: {
    title: 'How a project usually goes, working with me',
  },
  contact: {
    title: 'Got a cool project idea?',
    lead: 'Message me on Discord for the fastest reply, or email if you prefer. Tell me what you\'re after and we\'ll go from there.',
    discordLabel: 'Discord',
    emailLabel: 'Email',
    copyDiscord: 'Copy my Discord',
    copySuccess: 'Copied!',
    copyFailure: 'Copy failed, sorry',
    sendEmail: 'Send an email',
    faqTitle: 'Quick answers',
  },
  footer: {
    linksLabel: 'Footer links',
    github: 'GitHub',
    githubLink: 'View the website source on GitHub',
    backToTop: 'Back to top',
  },
};

// Repeatable page content: rotating headlines, project cards, process, and FAQ.
const content = {
  headlines: [
    'I create various designs.',
    'I create Roblox games.',
    'I study electrical engineering.',
    'I talk on Discord when bored.',
  ],
  aboutParagraphs: pageText.about.paragraphs,
  projects: [
    { title: 'Cozy Website V1', kind: 'Web design', year: '2025', image: 'cozy-website-v1.webp', note: 'The first version of my own site.' },
    { title: 'Roblox Home Redesign', kind: 'UI/UX', year: '2023', image: 'roblox-1.webp', note: 'A Steam-style home page for Roblox.' },
    { title: 'Roblox Game Page Redesign', kind: 'UI/UX', year: '2023', image: 'roblox-2.webp', note: 'The matching game page, same Steam-style look.' },
    { title: 'Yalp Logo & Banner', kind: 'Branding', year: '2022', image: 'yalp.webp', note: 'A fresh look for a Roblox Revival service.' },
    { title: 'Login Page Concept 1', kind: 'UI/UX', year: '2022', image: 'login-1.webp', note: 'A clean page focused on being easy to use.' },
    { title: 'Login Page Concept 2', kind: 'UI/UX', year: '2023', image: 'login-2.webp', note: 'Another take, this time with a glassy look.' },
    { title: 'Risk Game Map', kind: 'Graphic Design', year: '2024', image: 'risk-game.webp', note: 'A detailed old paper game map for a Risk game.' },
    { title: 'Wave UI', kind: 'App Design', year: '2025', image: 'wave-ui.webp', note: 'A sleek and modern UI design for an anticheat tester Roblox tool.' },
    { title: 'EP Logo', kind: 'Logo Design', year: '2024', image: 'ep-logo.webp', note: 'A logo design I made for a past community I was part of.' },
    { title: 'Wine Label Design', kind: 'Graphic Design', year: '2024', image: 'wine-label.webp', note: 'A custom wine label design.' },
    { title: 'Morning Soda', kind: 'Graphic Design', year: '2025', image: 'morning-soda.webp', note: 'A vibrant and refreshing label design for a fictional soda brand.' },
    { title: 'Sleepy Drink', kind: 'Graphic Design', year: '2023', image: 'sleepy-drink.webp', note: 'A calming and soothing label design for a fictional drink called "Sleepy".' },
  ],
  process: [
    { title: 'Discover', text: 'We talk about what you want, who it\'s for and what it needs to do.' },
    { title: 'Plan', text: 'I put together a simple plan so we both know where we\'re headed.' },
    { title: 'Create', text: 'I make the thing, and you get to weigh in along the way.' },
    { title: 'Deliver', text: 'Final tweaks, then I hand everything over ready to use.' },
  ],
  faq: [
    { question: 'How long does a project take?', answer: 'Small ones can take from a few days up to around 2 weeks, but bigger ones 2 to 4 weeks or more. We\'ll most likely agree on a deadline that works for both of us when we discuss the project.' },
    { question: 'Why is Discord faster than email?', answer: 'I\'m on Discord all the time, so replies are quicker and it\'s easier to go back and forth. Email usually gets an answer within a day.' },
    { question: 'What do you need to get started?', answer: 'Tell me what you\'re planning to build, send any brand guidelines you have, and share a few designs you like. Anything helps, even if it\'s just a rough sketch.' },
    { question: 'Do you code the projects?', answer: 'Nope, I just do the design. Coding is a different skill, so I\'d hand the designs over to whoever builds it.' },
  ],
};

// Public paths used by the page. Project files live in the configured directory.
const assets = {
  logo: '/cozy-navbar.webp',
  logoWidth: 180,
  logoHeight: 36,
  favicon: '/favicon.png',
  faviconSize: 18,
  profilePicture: '/my-pfp.gif',
  profileImageWidth: 140,
  profileImageHeight: 140,
};

// Theme, layout, widget, typography, and animation settings.
const design = {
  // Named palette entries are shared by CSS and inline status icons.
  colors: {
    background: '#0d0b09',
    surface: '#17130f',
    line: 'rgba(255, 240, 220, 0.12)',
    text: '#f6efe6',
    muted: '#b3a798',
    accent: '#ff8a1f',
    navBackground: 'rgba(13, 11, 9, 0.55)',
    navDivider: 'rgba(160, 160, 160, 0.2)',
    navLinkAccent: 'rgba(165, 94, 28, 0.45)',
    pillLight: '#f1e6d6',
    pillLightText: '#1a130b',
    pillLightHover: '#fff3e3',
    pillDark: 'rgba(255, 255, 255, 0.05)',
    pillDarkHover: 'rgba(255, 255, 255, 0.1)',
    pillGhostHover: 'rgba(255, 255, 255, 0.07)',
    heroOverlay: 'rgba(13, 11, 9, 0.85)',
    widgetBackground: 'rgba(23, 19, 15, 0.68)',
    widgetPanelBackground: 'rgba(23, 19, 15, 0.7)',
    widgetShadow: 'rgba(0, 0, 0, 0.2)',
    widgetTrack: 'rgba(255, 255, 255, 0.12)',
    widgetAlbum: '#d3b99a',
    locationBadge: 'rgba(255, 255, 255, 0.04)',
    locationBadgeHighlight: 'rgba(255, 255, 255, 0.06)',
    panelBackground: 'rgba(255, 255, 255, 0.04)',
    locationFlagBlue: '#002b7f',
    locationFlagYellow: '#fcd116',
    locationFlagRed: '#ce1126',
    locationFlagShadow: 'rgba(0, 0, 0, 0.35)',
    locationFlagShine: 'rgba(255, 255, 255, 0.2)',
    headline: '#e2c9a7',
    scrollHint: '#817a72',
    scrollArrow: '#a49a8d',
    copyBackground: '#4b3a22',
    copyHover: '#5d472a',
    projectPlaceholder: [
      '#2a1a0b', '#1d1710', '#2b1608', '#17130f', '#231a10', '#1a1008',
    ],
    projectPlaceholderAccent: [
      '#ff8a1f55', '#e8d6bd33', '#ff8a1f33', '#ff8a1f44', '#e8d6bd22', '#ff8a1f3a',
    ],
    auroraTop: 'rgba(181, 82, 35, 0.085)',
    auroraRight: 'rgba(157, 65, 29, 0.07)',
    auroraBottom: 'rgba(127, 52, 32, 0.06)',
    auroraOrbEmber: 'rgba(255, 117, 48, 0.1)',
    auroraOrbCopper: 'rgba(197, 78, 43, 0.078)',
    auroraOrbGold: 'rgba(222, 143, 69, 0.068)',
    auroraStart: '#15100c',
    auroraMiddle: '#0d0b09',
    auroraEnd: '#100c09',
    auroraVeilStart: 'rgba(255, 235, 209, 0.018)',
    auroraVeilEnd: 'rgba(255, 157, 79, 0.012)',
    lightboxBackground: '#050403',
    lightboxScrim: 'rgba(0, 0, 0, 0.55)',
    lightboxBarBackground: 'rgba(13, 11, 9, 0.6)',
    lightboxButtonHover: 'rgba(60, 40, 20, 0.8)',
    discordOnline: '#23a55a',
    discordIdle: '#f0b232',
    discordDnd: '#f23f43',
    discordOffline: '#80848e',
    discordOfflineCenter: '#17130f',
    discordDndMark: '#ffffff',
    wavePalette: ['#f2752b', '#ffd09a', '#ff8a1f'],
  },
  // Font families and the stylesheet that loads them.
  fonts: {
    heading: '\'Bricolage Grotesque\', system-ui, sans-serif',
    body: '\'Hanken Grotesk\', system-ui, sans-serif',
  },
  // Reusable gaps and padding for navigation, sections, and activity cards.
  spacing: {
    pageGutter: 'clamp(20px, 5vw, 68px)',
    navigationGap: '24px',
    navigationVertical: '14px',
    navigationLinkVertical: '8px',
    pillVertical: '12px',
    pillHorizontal: '22px',
    sectionVertical: 'clamp(70px, 10vw, 130px)',
    widgetPadding: '16px 18px 18px',
    widgetArtworkGap: '12px',
    widgetActivitiesGap: '14px',
    widgetActivityTopGap: '8px',
    sectionHeadingGap: '12px 40px',
    bodyCopyGap: '18px',
    heroPaddingTop: '120px',
    heroInnerPaddingBottom: '36px',
    stackedHeroPaddingTop: '110px',
    stackedHeroInnerPaddingBottom: '28px',
    widgetTop: '22%',
    widgetBottomMargin: '32px',
    sectionHeadingBottom: '40px',
    cardGridGap: '22px',
    cardBodyPadding: '20px 22px 24px',
    kickerBottom: '18px',
    ctaRowGap: '12px',
    ctaRowTop: '28px',
    panelGap: '8px 20px',
    panelTop: '44px',
    panelPadding: '14px 16px 14px 24px',
    scrollHintTop: '14px',
    scrollHintGap: '8px',
    contactListTop: '28px',
    faqItemPadding: '14px 0',
    footerPadding: '28px',
    lightboxNavigationPadding: '0 0 4px',
  },
  // Key layout dimensions for the hero, status widget, and project content.
  dimensions: {
    radius: '14px',
    navigationLogoHeight: '36px',
    heroContentWidth: '760px',
    heroMinHeight: '100svh',
    widgetWidth: 'min(430px, 34vw)',
    widgetMinHeight: '164px',
    widgetMobileMinHeight: 'clamp(185px, calc(345px - 43.75vw), 205px)',
    widgetMobileMaxWidth: '560px',
    widgetRadius: '24px',
    artwork: '88px',
    progressTrackHeight: '4px',
    waveWidth: '120px',
    waveHeight: '18px',
    gameFallbackWidth: '60px',
    gameFallbackHeight: '52px',
    profilePicture: '112px',
    contentWidth: '1100px',
    projectCardMinWidth: '300px',
    statusIcon: '16px',
    activitySmallIcon: '19px',
    projectSearchWidth: '420px',
    aboutTextWidth: '58ch',
    projectDescriptionWidth: '40ch',
    leadTextWidth: '52ch',
    contactTextWidth: '46ch',
    thumbnailAspectRatio: '16 / 10',
    lightboxNavigationButton: '48px',
    mobileLightboxNavigationButton: '40px',
    locationFlagWidth: '21px',
    locationFlagHeight: '14px',
    logoMobileHeight: '26px',
    widgetArtworkRadius: '10px',
    gameFallbackStrokeWidth: '1.5',
    widgetProgressWaveClip: 'inset(-18px 0 0 round 2px)',
  },
  // Site-wide type scale.
  typography: {
    bodySize: '1.05rem',
    heroHeadingSize: 'clamp(2.8rem, 7.6vw, 6rem)',
    sectionHeadingSize: 'clamp(2rem, 4.5vw, 3.2rem)',
    smallText: '0.85rem',
    statusText: '0.9rem',
    buttonText: '0.95rem',
    navLinks: '0.95rem',
    statusActivity: '0.96rem',
    activityDetails: '0.86rem',
    activityMetadata: '0.76rem',
    progressTime: '0.72rem',
    locationCode: '0.68rem',
    cardTitle: '1.3rem',
    bodyLineHeight: '1.6',
    headingLineHeight: '1.05',
  },
  // Animation durations, intervals, and movement.
  motion: {
    headlineInterval: 4000,
    headlineTransition: 350,
    headlineWordStagger: 70,
    headlineWordDuration: 500,
    activityTransition: '0.22s',
    projectCardDuration: '0.55s',
    projectCardDelay2: '0.06s',
    projectCardDelay3: '0.12s',
    projectCardDelay4: '0.18s',
    projectCardDelay5: '0.24s',
    projectCardDelay6: '0.3s',
    projectCardOffset: '12px',
    progressWaveDuration: '3s',
    scrollBounceDuration: '1.6s',
    auroraDriftDuration: '24s',
    auroraOrbDuration: '18s',
    auroraOrbSecondaryDuration: '22s',
    lightboxDuration: '0.18s',
    auroraTransform: 'translate3d(7%, -5%, 0) scale(1.08)',
    auroraOrbTransform: 'translate3d(18%, 12%, 0) scale(1.08)',
    auroraOrbReverseTransform: 'translate3d(-18%, 14%, 0) scale(1.08)',
    waveShift: '-120px',
    logoPressDuration: '0.15s',
    navigationHoverDuration: '0.18s',
    navigationUnderlineDuration: '0.24s',
    buttonPressDuration: '0.15s',
    buttonHoverDuration: '0.15s',
  },
  // Generated graphic assets, composed from the configured palette.
  effects: {
    waveSvg: '',
    widgetShadow: '0 22px 60px',
    widgetBackdropBlur: '12px',
    navBackdropBlur: '14px',
    panelBackdropBlur: '10px',
    auroraBackdropBlur: '18px',
    auroraGlowBlur: '100px',
    auroraOrbBlur: '96px',
    projectPreviewBlur: '22px',
    projectPreviewBrightness: '0.55',
    lightboxBackdropBlur: '42px',
    lightboxBackdropBrightness: '0.45',
    themeVeilBackdropSaturation: '108%',
    auroraSaturation: '100%',
  },
};

// Request and interaction timing. These values do not change the page's visual style.
const behavior = {
  discordRefreshInterval: 60_000,
  activityProgressInterval: 1000,
  songTransitionRefreshInterval: 3000,
  songTransitionRetries: 4,
  projectSearchMaxLength: 80,
  navReadingLineRatio: 0.28,
  navReadingLineMaxOffset: 220,
  pageBottomThreshold: 8,
  clipboardFeedbackDuration: 1800,
  discordCacheDuration: 3_000,
  discordApplicationIconCacheDuration: 6 * 60 * 60 * 1000,
  missingDiscordApplicationIconCacheDuration: 5 * 60 * 1000,
  statusCacheMaxAgeSeconds: 2,
  statusCacheSharedMaxAgeSeconds: 3,
  statusCacheStaleWhileRevalidateSeconds: 0,
  initialVisibleProjects: 6,
};

design.effects.waveSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="18" viewBox="0 0 120 18"><path d="M0 9 C20 1 40 1 60 9 S100 17 120 9 L120 26 L0 26 Z" fill="${design.colors.wavePalette[0]}" fill-opacity=".4"/><path d="M0 9 C7 6 13 6 20 9 S33 12 40 9 S53 6 60 9 S73 12 80 9 S93 6 100 9 S113 12 120 9 L120 26 L0 26 Z" fill="${design.colors.wavePalette[1]}" fill-opacity=".52"/><path d="M0 9 C10 3 20 3 30 9 S50 15 60 9 S80 3 90 9 S110 15 120 9 L120 26 L0 26 Z" fill="${design.colors.wavePalette[2]}"/></svg>`;

function buildCssVariables() {
  const variables: Record<string, string> = {};
  const toKebabCase = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  const addTokens = (group: string, values: Record<string, string | number>) => {
    for (const [name, value] of Object.entries(values)) {
      variables[`--config-${group}-${toKebabCase(name)}`] = typeof value === 'number' ? `${value}ms` : value;
    }
  };

  addTokens('color', Object.fromEntries(
    Object.entries(design.colors)
      .filter(([, value]) => typeof value === 'string')
      .map(([name, value]) => [name, value as string]),
  ));
  addTokens('font', {
    heading: design.fonts.heading,
    body: design.fonts.body,
  });
  addTokens('space', design.spacing);
  addTokens('dimension', design.dimensions);
  addTokens('type', design.typography);
  addTokens('motion', design.motion);
  addTokens('effect', Object.fromEntries(
    Object.entries(design.effects).filter(([name]) => name !== 'waveSvg'),
  ) as Record<string, string>);
  variables['--config-color-project-placeholder-0'] = design.colors.projectPlaceholder[0];
  variables['--config-color-project-placeholder-1'] = design.colors.projectPlaceholder[1];
  variables['--config-color-project-placeholder-2'] = design.colors.projectPlaceholder[2];
  variables['--config-color-project-placeholder-3'] = design.colors.projectPlaceholder[3];
  variables['--config-color-project-placeholder-4'] = design.colors.projectPlaceholder[4];
  variables['--config-color-project-placeholder-5'] = design.colors.projectPlaceholder[5];
  variables['--config-color-project-accent-0'] = design.colors.projectPlaceholderAccent[0];
  variables['--config-color-project-accent-1'] = design.colors.projectPlaceholderAccent[1];
  variables['--config-color-project-accent-2'] = design.colors.projectPlaceholderAccent[2];
  variables['--config-color-project-accent-3'] = design.colors.projectPlaceholderAccent[3];
  variables['--config-color-project-accent-4'] = design.colors.projectPlaceholderAccent[4];
  variables['--config-color-project-accent-5'] = design.colors.projectPlaceholderAccent[5];
  variables['--config-widget-wave-image'] = `url("data:image/svg+xml,${encodeURIComponent(design.effects.waveSvg)}")`;
  return Object.entries(variables).map(([name, value]) => `${name}: ${value}`).join('; ');
}

export const siteConfig = {
  identity,
  pageText,
  content,
  assets,
  design,
  behavior,
  themeStyle: buildCssVariables(),
};
