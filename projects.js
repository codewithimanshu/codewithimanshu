// Order controls the project index and the profile README. Keep slugs stable for deep links.
window.PROJECTS = [
  {
    slug: 'coding-agent-cookbook',
    title: 'Coding Agent Cookbook',
    category: 'AI development',
    status: 'pilot',
    description:
      'A signup button looks fine on mobile. Tap it and nothing happens. Find out why, fix it and prove the fix works.',
    details: [
      'Reproduce the missed tap in a phone preview.',
      'Reveal the invisible layer that intercepts the tap.',
      'Compare the fix at three phone widths and on desktop.',
    ],
  },
  {
    slug: 'ui-motion-playground',
    title: 'UI Motion Playground',
    category: 'Creative coding',
    status: 'planned',
    description: 'Tune the motion of an interface and take the working code with you.',
    details: [
      'Experiment with a spring on a checkout button.',
      'Compare the same interaction with motion reduced.',
      'Copy a self-contained example into a project.',
    ],
  },
  {
    slug: 'awesome-first-contributions',
    title: 'Awesome First Contributions',
    category: 'Developer resources',
    status: 'planned',
    description: 'Find a project where a first contribution is actually within reach.',
    details: [
      'Filter by language and setup requirements.',
      'Read a recent first-time contributor’s merged change.',
      'Jump to the contribution guide for the original project.',
    ],
  },
  {
    slug: 'ai-agents-by-example',
    title: 'AI Agents by Example',
    category: 'AI development',
    status: 'planned',
    description: 'Build small agents with sample inputs and answers you can check by hand.',
    details: [
      'Give a budget assistant a fictional month of expenses.',
      'Check its savings forecast against a simple calculation.',
      'Test how it handles contradictory information.',
    ],
  },
  {
    slug: 'awesome-market-data-apis',
    title: 'Awesome Market Data APIs',
    category: 'Developer resources',
    status: 'planned',
    description: 'Compare sources of market data before writing an integration.',
    details: [
      'Compare API access requirements, limits and usage terms.',
      'Inspect an example response and the time it was checked.',
      'Try a small client with sample data.',
    ],
  },
  {
    slug: 'threejs-starter-kit',
    title: 'Three.js Starter Kit',
    category: 'Creative coding',
    status: 'planned',
    description: 'Start with an empty 3D scene and build a miniature workspace.',
    details: [
      'Frame the room with an orthographic camera.',
      'Move the light to compare shadow shapes.',
      'Add an object you can select by mouse, touch or keyboard.',
    ],
  },
  {
    slug: 'code-to-video',
    title: 'Code to Video',
    category: 'Creative coding',
    status: 'planned',
    description: 'Turn a small simulation into a narrated visual explanation.',
    details: [
      'Model a queue with one cashier and a growing line.',
      'Open a second counter and compare waiting times.',
      'Render the explanation with captions.',
    ],
  },
  {
    slug: 'system-design-labs',
    title: 'System Design Labs',
    category: 'Engineering',
    status: 'planned',
    description: 'Build a chat app for two people, then make it survive a dropped connection.',
    details: [
      'Deliver a message while the recipient is offline.',
      'Replay a queue without duplicating messages.',
      'Inspect a trace to locate the slowest step.',
    ],
  },
];
