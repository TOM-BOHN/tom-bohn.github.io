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
    files: ['components/ThemeProvider.tsx'],
    rules: {
      // Hydration-safe theme init sets state after mount; keep this scoped.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]

export default config
