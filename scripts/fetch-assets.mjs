import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = 'https://upload.wikimedia.org/wikipedia/commons/';
const silk = 'Unknown%2C_Iran%2C_mid-16th_Century_-_The_Rothschild_Small_Silk_Medallion_Carpet_-_Google_Art_Project.jpg';
const assets = [
  ['heriz.jpg', base + 'f/f6/Antique_Serapi_carpet%2C_Heriz_region%2C_Northwest_Persia%2C_9ft_11in_x_12ft_10in%2C_circa_1875%2C.jpg'],
  ['silk.jpg', base + `thumb/6/6c/${silk}/960px-${silk}`],
  ['ardabil.jpg', base + '7/71/Ardabil_Carpet.jpg'],
  ['kerman.jpg', base + 'c/cb/Sanguszko_carpet_01.jpg'],
];

for (const [name, url] of assets) {
  let success = false;
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'CarpoliGallery/1.0 (educational sample gallery; Wikimedia Commons attribution in site footer)' },
      signal: AbortSignal.timeout(30000),
    });
    if (response.ok && response.headers.get('content-type')?.startsWith('image/')) {
      const bytes = Buffer.from(await response.arrayBuffer());
      await writeFile(fileURLToPath(new URL(`../public/carpets/${name}`, import.meta.url)), bytes);
      console.log(`Downloaded ${name}: ${Math.round(bytes.length / 1024)} KB`);
      success = true;
      break;
    }
    console.log(`${name}: HTTP ${response.status}; retrying`);
    await new Promise(resolve => setTimeout(resolve, 3000 * (attempt + 1)));
  }
  if (!success) throw new Error(`Unable to download ${name}`);
  await new Promise(resolve => setTimeout(resolve, 1000));
}
