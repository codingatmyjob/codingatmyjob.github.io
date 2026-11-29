const fs = require('node:fs');
const path = require('node:path');

function formatXml(xml) {
  let indentation = 0;
  const lines = xml.trim().replace(/>\s*</g, '>\n<').split('\n');

  return `${lines
    .map((line) => {
      const tag = line.trim();
      if (tag.startsWith('</')) {
        indentation = Math.max(0, indentation - 1);
      }

      const formattedLine = `${'  '.repeat(indentation)}${tag}`;
      if (
        /^<[^!?/][^>]*>$/.test(tag) &&
        !tag.endsWith('/>') &&
        !/<\/[^>]+>$/.test(tag)
      ) {
        indentation += 1;
      }

      return formattedLine;
    })
    .join('\n')}\n`;
}

const outputDir = path.resolve(__dirname, '../dist/client');
const publicSitemap = path.resolve(__dirname, '../public/sitemap.xml');
const sitemapFiles = fs
  .readdirSync(outputDir)
  .filter((file) => /^sitemap-\d+\.xml$/.test(file));

if (sitemapFiles.length !== 1) {
  throw new Error(
    `Expected exactly one generated sitemap file, found ${sitemapFiles.length}.`
  );
}

const generatedSitemap = path.join(outputDir, sitemapFiles[0]);
const outputSitemap = path.join(outputDir, 'sitemap.xml');
const sitemapXml = formatXml(fs.readFileSync(generatedSitemap, 'utf8'));
fs.writeFileSync(outputSitemap, sitemapXml);
fs.writeFileSync(publicSitemap, sitemapXml);
fs.unlinkSync(generatedSitemap);

const indexPath = path.join(outputDir, 'sitemap-index.xml');
if (fs.existsSync(indexPath)) {
  fs.unlinkSync(indexPath);
}
