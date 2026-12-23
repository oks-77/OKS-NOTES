// Build for the public deployment (own accounts + social sign-in). Used by wrangler.toml.
import '../scripts/build.mjs';
import fs from 'node:fs';
import {loadAuthAssets} from '../scripts/local-auth/assets.mjs';
fs.writeFileSync('dist/auth-assets.mjs','export default '+JSON.stringify(loadAuthAssets())+';\n');
