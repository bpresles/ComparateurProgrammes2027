import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

const PRIMARY_FORBIDDEN_PATTERN = {
  group: ['../secondary', '../secondary/**', '**/adapters/secondary/**', '**/composition/**'],
  message:
    'Les adaptateurs primaires (src/adapters/primary/) ne doivent jamais importer src/adapters/secondary/ ni src/composition/.',
}

const SECONDARY_FORBIDDEN_PATTERN = {
  group: ['../primary', '../primary/**', '**/adapters/primary/**', '**/composition/**'],
  message:
    'Les adaptateurs secondaires (src/adapters/secondary/) ne doivent jamais importer src/adapters/primary/ ni src/composition/.',
}

const NODE_FORBIDDEN_IN_BROWSER_PATTERN = {
  group: ['node:*'],
  message:
    'Les modules navigateur (src/adapters/primary/web/ et src/adapters/secondary/browser/) ne doivent jamais importer node:*.',
}

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
    ],
    languageOptions: { ecmaVersion: 2023, globals: globals.browser },
  },
  {
    files: ['vite.config.ts', 'middleware.ts', 'middleware.test.ts', 'scripts/**/*.ts', 'api/**/*.ts'],
    languageOptions: { ecmaVersion: 2023, globals: globals.node },
  },
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '../application',
                '../application/**',
                '**/application/**',
                '../adapters',
                '../adapters/**',
                '**/adapters/**',
                '../composition',
                '../composition/**',
                '**/composition/**',
                'react',
                'react-dom',
                'react-dom/**',
                'lucide-react',
                '@vercel/*',
                'node:*',
              ],
              message:
                'La couche Domaine (src/domain/) doit rester strictement pure et indépendante des autres couches et frameworks.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/application/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '../adapters',
                '../adapters/**',
                '**/adapters/**',
                '../composition',
                '../composition/**',
                '**/composition/**',
                'react',
                'react-dom',
                'react-dom/**',
                'lucide-react',
                '@vercel/*',
                'node:*',
              ],
              message:
                'La couche Application (src/application/) ne peut dépendre que de src/domain/ et de ses propres ports.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/adapters/primary/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [PRIMARY_FORBIDDEN_PATTERN] }],
    },
  },
  {
    files: ['src/adapters/primary/web/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [PRIMARY_FORBIDDEN_PATTERN, NODE_FORBIDDEN_IN_BROWSER_PATTERN] },
      ],
    },
  },
  {
    files: ['src/adapters/secondary/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [SECONDARY_FORBIDDEN_PATTERN] }],
    },
  },
  {
    files: ['src/adapters/secondary/browser/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [SECONDARY_FORBIDDEN_PATTERN, NODE_FORBIDDEN_IN_BROWSER_PATTERN] },
      ],
    },
  },
  {
    files: [
      'src/domain/**/*.{ts,tsx}',
      'src/application/**/*.{ts,tsx}',
      'src/adapters/primary/**/*.{ts,tsx}',
      'src/adapters/secondary/**/*.{ts,tsx}',
    ],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ImportExpression',
          message:
            'Les imports dynamiques import(...) sont réservés à src/composition/ afin de préserver le découpage de bundle contrôlé.',
        },
      ],
    },
  },
)
