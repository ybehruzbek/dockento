import js from '@eslint/js'
import { globalIgnores } from 'eslint/config'
import globals from 'globals'
import ts from 'typescript-eslint'

export default ts.config(
  globalIgnores(['sinov/natija/', 'dokon/', '.claude/']),
  js.configs.recommended,
  ts.configs.recommended,
  // Portfolio’dagi (eslint-config-next) daraja saqlangan: bular ogohlantirish, xato emas.
  { rules: { '@typescript-eslint/no-unused-expressions': 'warn', '@typescript-eslint/no-unused-vars': 'warn' } },
  { languageOptions: { globals: { ...globals.browser, ...globals.node, chrome: 'readonly' } } },
)
