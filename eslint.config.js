import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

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
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '../secondary',
                '../secondary/**',
                '**/adapters/secondary/**',
                '**/composition/**',
              ],
              message:
                'Les adaptateurs primaires (src/adapters/primary/) ne doivent jamais importer src/adapters/secondary/ ni src/composition/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/adapters/secondary/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '../primary',
                '../primary/**',
                '**/adapters/primary/**',
                '**/composition/**',
              ],
              message:
                'Les adaptateurs secondaires (src/adapters/secondary/) ne doivent jamais importer src/adapters/primary/ ni src/composition/.',
            },
          ],
        },
      ],
    },
  },
)
