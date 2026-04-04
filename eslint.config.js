import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  js.configs.recommended,
  ...pluginVue.configs['flat/recommended'],

  {
    // Global env — browser + Chrome extension APIs
    languageOptions: {
      globals: {
        ...globals.browser,
        chrome: 'readonly',
      },
    },
  },

  {
    // JS/Vue source files
    files: ['src/**/*.{js,vue}'],
    rules: {
      // Possible errors
      'no-console': 'warn',
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],

      // Code style
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'arrow-body-style': ['warn', 'as-needed'],

      // Vue — disable cosmetic formatting rules
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/multiline-html-element-content-newline': 'off',
      'vue/html-self-closing': 'off',

      // Vue — keep useful rules
      'vue/component-definition-name-casing': ['error', 'PascalCase'],
      'vue/no-unused-vars': 'warn',
      'vue/attributes-order': 'warn',
    },
  },

  {
    // Ignore build output and config files
    ignores: ['dist/**', 'node_modules/**'],
  },
]
