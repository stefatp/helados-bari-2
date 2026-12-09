const {SUPABASE_URL:url='',SUPABASE_ANON_KEY:key=''}=process.env;
require('fs').writeFileSync('config.js',`window.ENV=${JSON.stringify({url,key})};`);
