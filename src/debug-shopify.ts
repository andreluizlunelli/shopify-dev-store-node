import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

// Load .env manually
const envPath = path.resolve(__dirname, '../.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const [key, ...valueParts] = trimmed.split('=');
  process.env[key.trim()] = valueParts.join('=').trim().replace(/^"|"$/g, '');
}

const shop = process.env.SHOPIFY_SHOP!;
const apiVersion = process.env.SHOPIFY_API_VERSION ?? '2025-01';
const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;
const clientId = process.env.SHOPIFY_CLIENT_ID;
const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;

const QUERY = `
  query {
    products(first: 3) {
      edges {
        node {
          id
          title
        }
      }
    }
  }
`;

async function fetchToken(): Promise<string> {
  console.log('\n[OAuth] Fetching token from /admin/oauth/access_token ...');
  const url = `https://${shop}/admin/oauth/access_token`;
  const body = {
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'client_credentials',
  };
  console.log('[OAuth] POST', url);
  console.log('[OAuth] body:', JSON.stringify(body));

  const res = await axios.post(url, body);
  console.log('[OAuth] status:', res.status);
  console.log('[OAuth] response:', JSON.stringify(res.data, null, 2));
  return res.data.access_token;
}

async function run() {
  console.log('=== Shopify Debug Script ===');
  console.log('SHOPIFY_SHOP:', shop);
  console.log('SHOPIFY_API_VERSION:', apiVersion);
  console.log(
    'SHOPIFY_ACCESS_TOKEN:',
    accessToken ? `set (${accessToken.substring(0, 8)}...)` : 'NOT SET',
  );
  console.log('SHOPIFY_CLIENT_ID:', clientId ?? 'NOT SET');
  console.log(
    'SHOPIFY_CLIENT_SECRET:',
    clientSecret ? `set (${clientSecret.substring(0, 4)}...)` : 'NOT SET',
  );

  let token: string;
  if (accessToken) {
    console.log('\n[Auth] Using static SHOPIFY_ACCESS_TOKEN');
    token = accessToken;
  } else {
    token = await fetchToken();
  }

  const url = `https://${shop}/admin/api/${apiVersion}/graphql.json`;
  console.log('\n[GraphQL] POST', url);
  console.log(
    '[GraphQL] X-Shopify-Access-Token:',
    token.substring(0, 8) + '...',
  );

  const res = await axios.post(
    url,
    { query: QUERY },
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': token,
      },
      validateStatus: () => true, // don't throw on non-2xx
    },
  );

  console.log('[GraphQL] status:', res.status);
  console.log('[GraphQL] response:', JSON.stringify(res.data, null, 2));
}

run().catch((err) => {
  console.error('\n[ERROR]', err.message);
  if (err.response) {
    console.error('status:', err.response.status);
    console.error('data:', JSON.stringify(err.response.data, null, 2));
  }
  process.exit(1);
});
