import type { ConfigFile } from '@rtk-query/codegen-openapi';

const config: ConfigFile = {
  schemaFile: 'https://aumo.onrender.com/openapi/v1.json',
  apiFile: './src/lib/api/baseApi.ts',
  apiImport: 'baseApi',
  outputFile: './src/lib/api/generatedApi.ts',
  exportName: 'generatedApi',
  hooks: true,
};

export default config;
