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
  location: 'Romania',
  studentStatus: '17, Student @ High school',
};

// Labels and site copy. Edit the matching section to change visible wording.
export const pageText = {
  pageTitle: 'Cozy | Creative student from Romania',
  pageDescription: 'I\'m Cozy, a creative student from Romania. I sometimes make designs, game maps, games and other things I find interesting. Take a look at what I\'ve made.',
  navigation: {
    ariaLabel: 'Main',
    designs: 'stuff',
    about: 'about',
    contact: 'say hi',
  },
  hero: {
    greeting: 'hey, i\'m cozy.',
    intro: [
      'i\'m 17 and i currently live in romania. i love designing and creating things: logos, game maps, roblox stuff, drink labels, or whatever i thought of at 3 am.',
      'most of it is for friends, some of it is freelance, and some of it is just for me.',
    ],
    primaryAction: 'see what i\'ve made',
    secondaryAction: 'my discord',
    fireLabel: 'Throw a log on the fire',
    fireHint: 'psst, click the fire',
  },
  status: {
    cardLabel: 'Discord status and activities',
    checkingStatus: 'Checking status...',
    checkingActivity: 'Checking Discord activity...',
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
      online: 'fire\'s going, come sit',
      idle: 'fire\'s low, probably afk',
      dnd: 'busy with something, fire\'s still on',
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

export const faq = [
  { question: 'How long does a project take?', answer: 'Small ones can take from a few days up to around 2 weeks, but bigger ones 2 to 4 weeks or more. We\'ll most likely agree on a deadline that works for both of us when we discuss the project.' },
  { question: 'Why is Discord faster than email?', answer: 'I\'m on Discord all the time, so replies are quicker and it\'s easier to go back and forth. Email usually gets an answer within a day.' },
  { question: 'What do you need to get started?', answer: 'Tell me what you\'re planning to build, send any brand guidelines you have, and share a few designs you like. Anything helps, even if it\'s just a rough sketch.' },
  { question: 'Do you code the projects?', answer: 'Nope, I just do the design. Coding is a different skill, so I\'d hand the designs over to whoever builds it.' },
];
