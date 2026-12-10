import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'

const config = [
  ...nextCoreWebVitals,
  // Cached historical builds from `npm run releases:shots` (git-ignored).
  { ignores: ['scripts/*/.cache/**'] },
  {
    // New-tab links go through SmartLink, which adds rel=noopener and the
    // "(opens in a new tab)" hint; writing target="_blank" by hand skips both.
    files: ['app/**/*.tsx', 'components/**/*.tsx'],
    ignores: ['components/ui/SmartLink.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          "JSXAttribute[name.name='target'][value.value='_blank']",
          "JSXAttribute[name.name='target'] > JSXExpressionContainer > Literal[value='_blank']",
        ].map((selector) => ({
          selector,
          message: 'Use SmartLink (components/ui/SmartLink.tsx) for links that open a new tab.',
        })),
      ],
    },
  },
  {
    // Components get types and helpers from client-safe models (lib/*Model.ts),
    // never from the build-time loaders that read files with Node APIs.
    files: ['components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['fs', 'path', 'node:fs', 'node:path'].map((name) => ({
            name,
            message: 'Components must not read files; load data in the route and pass it as props.',
          })),
          patterns: [
            {
              regex: '^@/lib/(blog|content|hub|json|links|markdown|projectPages|projects|releases|v2me)$',
              message: 'Build-time loader (reads files): import types and helpers from its lib/*Model.ts instead.',
            },
          ],
        },
      ],
    },
  },
  {
    // One direction only: components use lib, never the other way round.
    files: ['lib/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(@|\\.\\.)/components/',
              message: 'lib/ must not import components: move the shared part into lib/, or this file into components/<feature>/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['components/ThemeProvider.tsx'],
    rules: {
      // Hydration-safe theme init sets state after mount; keep this scoped.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]

export default config
