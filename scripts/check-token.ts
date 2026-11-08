import { getConfig } from '../src/config.js';
import { getInstagramToken } from '../src/storage/blobs.js';

async function main() {
  const config = getConfig();
  const currentToken = (await getInstagramToken()) || config.IG_ACCESS_TOKEN;

  console.log('--- INSTAGRAM TOKEN VA PROFIL SINOVI ---');
  console.log(`Host: ${config.IG_API_HOST}`);
  console.log(`Version: ${config.IG_API_VERSION}`);
  console.log(`User ID: ${config.IG_USER_ID}`);

  const url = `https://${config.IG_API_HOST}/${config.IG_API_VERSION}/me?fields=id,username,account_type&access_token=${currentToken}`;

  try {
    const res = await fetch(url);
    const data = await res.json() as any;

    if (!res.ok || data.error) {
      console.error('Xatolik:', data.error);
      return;
    }

    console.log('✓ Token to\'g\'ri va faol!');
    console.log('Akkaunt ma\'lumotlari:', data);
  } catch (err: any) {
    console.error('So\'rov yuborishda xatolik:', err.message);
  }
}

main().catch(console.error);
