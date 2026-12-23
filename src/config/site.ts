// Who the site belongs to, and the words on it.
// Projects live in src/content/projects, and colors and sizes in src/styles.

// Identity and contact details shown across the site.
export const identity = {
  name: 'Cozy',
  discordName: 'cozyhq',
  discordId: '311167867297202186',
  discordProfile: 'https://discord.com/users/311167867297202186',
  email: 'cozyhqinquiries@gmail.com',
  language: 'en',
};

// Labels and site copy. Edit the matching section to change visible wording.
export const pageText = {
  pageTitle: 'Cozy | Creative student from Romania',
  pageDescription: 'I’m Cozy, a creative student from Romania. I sometimes make designs, game maps, games and other things I find interesting. Take a look at what I’ve made.',
  previewAlt: 'A campfire in the woods at night, next to the words hey, i’m cozy.',
  // The card Discord shows when someone shares a link to the site.
  discordCard: {
    title: 'cozyhq.me',
    text: 'logos, game maps, roblox stuff, drink labels, or whatever i thought of at 3 am.',
    seeProjects: 'see what i’ve made',
    discord: 'my discord',
    readStory: 'read about it',
    seeEverything: 'everything else',
  },
  navigation: {
    skip: 'skip to the content',
    ariaLabel: 'Main',
    designs: 'stuff',
    about: 'about',
    contact: 'say hi',
  },
  hero: {
    greeting: 'hey, i’m cozy.',
    intro: [
      'i’m 17 and i currently live in romania. i love designing and creating things: logos, game maps, roblox stuff, drink labels, or whatever i thought of at 3 am.',
      'most of it is for friends, some of it is freelance, and some of it is just for me.',
    ],
    primaryAction: 'see what i’ve made',
    secondaryAction: 'my discord',
    fireLabel: 'Throw a log on the fire',
    fireHint: 'psst, click the fire',
    fireHintTouch: 'psst, tap the fire',
  },
  status: {
    cardLabel: 'Discord status and activities',
    checkingStatus: 'Checking status…',
    checkingActivity: 'Checking Discord activity…',
    checkingDiscordLabel: 'Checking Discord status',
    unavailableStatus: 'Status unavailable',
    unavailableActivity: 'Discord activity is currently unavailable',
    noActivity: 'Not playing anything right now.',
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
    // What the note says about the fire, by Discord status.
    fireLines: {
      online: 'fire’s going, come sit',
      idle: 'fire’s low, probably afk',
      dnd: 'busy with something, fire’s still on',
      offline: 'just embers, probably asleep',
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
    title: 'a bit about me',
    photoLabel: '{name}’s avatar, a small campfire',
    photoCaption: 'me, basically',
    paragraphs: [
      'i like making things and seeing them come together, whether that’s a design, a game map or some small project i thought of on a walk.',
      'so far that’s been ui, logos, banners, maps, card and board games, and even some games on roblox. some of it was for friends, some of it was freelance, and some i made just to learn something new.',
    ],
    // The sticky notes. Change these whenever they stop being true.
    notes: [
      { label: 'studying', text: 'electrical engineering' },
      { label: 'want to try', text: 'game development, one day' },
      { label: 'usually found', text: 'on discord, or playing something' },
      { label: 'best ideas', text: 'on a walk, or at 3\u00a0am' },
    ],
  },
  projects: {
    title: 'stuff i’ve made',
    description: 'things i made for myself, for friends and for commissions over the years.',
    filterLabel: 'Filter projects',
    filters: {
      all: 'everything',
      screens: 'screens',
      print: 'maps, labels & print',
      logos: 'logos',
    },
    filterCount: 'Showing {count} projects',
    readStory: 'more about it',
    viewImage: 'Open {title}',
    previewImage: 'Preview of {title}',
    lightboxCaption: '{title} ({current}/{total})',
    lightboxLabel: 'Image viewer',
    previousImage: 'Previous image',
    nextImage: 'Next image',
    closeImage: 'Close',
  },
  story: {
    back: 'back to everything',
    closeups: 'up close',
    next: 'next one',
  },
  contact: {
    title: 'say hi',
    paragraphs: [
      'got an idea, a question, or just want to talk? discord is the fastest way to reach me, i’m on there all the time. email works too, it just takes me a bit longer.',
      'if it’s about a project: i do the design part, not the code. tell me what you’re after and we’ll figure out the rest together.',
    ],
    discordLabel: 'discord',
    emailLabel: 'email',
    copy: 'copy',
    openDiscord: 'message me on discord',
    copySuccess: 'copied!',
    copyFailure: 'oops',
  },
  notFound: {
    pageTitle: 'Lost in the woods | Cozy',
    title: 'you wandered off the path.',
    text: 'there’s nothing here but trees. the fire’s back this way.',
    action: 'back to the fire',
    sign: '404',
    signText: 'nobody camps here',
  },
  sounds: {
    on: 'sounds on',
    off: 'sounds off',
  },
  footer: {
    linksLabel: 'Footer links',
    name: 'cozy',
    /** What the name turns into when you click it, on its way back up. It's shown mirrored, so the
        mouth is a round one that smiles. */
    nameReaction: 'c:',
    line: 'you made it to the bottom. nothing left to dig up but the source code.',
    hereTitle: 'around here',
    elsewhereTitle: 'elsewhere',
    discord: 'discord',
    github: 'github',
    email: 'email',
    githubLink: 'View the website source on GitHub',
    backToTop: 'back to the surface',
  },
};
