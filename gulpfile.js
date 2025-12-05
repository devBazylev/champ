import { readFileSync, rmSync } from 'node:fs';
import { Transform } from 'node:stream';
import { Buffer } from 'node:buffer';
import { pathToFileURL } from 'node:url';
import gulp from 'gulp';
import plumber from 'gulp-plumber';
import htmlmin from 'gulp-htmlmin';
import * as dartSass from 'sass';
import gulpSass from 'gulp-sass';
import postcss from 'gulp-postcss';
import postUrl from 'postcss-url';
import lightningcss from 'postcss-lightningcss';
import { createGulpEsbuild } from 'gulp-esbuild';
import browserslistToEsbuild from 'browserslist-to-esbuild';
import sharp from 'gulp-sharp-responsive';
import svgo from 'gulp-svgmin';
import { stacksvg } from 'gulp-stacksvg';
import server from 'browser-sync';

const { src, dest, watch, series, parallel } = gulp;
const sass = gulpSass(dartSass);
const PATH_TO_ADMIN_PANEL = './admin-panel.js';
const PATH_TO_SOURCE = './source/';
const PATH_TO_DIST = './build/';
const PATH_TO_RAW = './raw/';
const PATHS_TO_STATIC = [
  `${PATH_TO_SOURCE}fonts/**/*.{woff2,woff}`,
  `${PATH_TO_SOURCE}*.ico`,
  `${PATH_TO_SOURCE}*.webmanifest`,
  `${PATH_TO_SOURCE}favicons/**/*.{png,svg}`,
  `${PATH_TO_SOURCE}images/**/*`,
  `${PATH_TO_SOURCE}videos/**/*`,
  `!${PATH_TO_SOURCE}**/README.md`,
];
let isDevelopment = true;

function updateAdminPanelPaths(adminPanelData) {
  return new Transform({
    objectMode: true,
    transform(file, encoding, callback) {
      if (file.isNull()) {
        return callback(null, file);
      }

      if (file.isStream()) {
        return callback(new Error('Streaming not supported'));
      }

      let content = file.contents.toString();

      if (!content || content.trim().length === 0) {
        return callback(null, file);
      }

      if (adminPanelData['vector-content']) {
        for (const [key, path] of Object.entries(adminPanelData['vector-content'])) {
          const contentVectorRegex = new RegExp(
            `(<[^>]+data-vector-content=["']${key}["'][^>]*src=["'])([^"']+)(["'])`,
            'gi'
          );
          content = content.replace(contentVectorRegex, `$1${path}$3`);
        }
      }

      if (adminPanelData['vector-decor']) {
        for (const [key, path] of Object.entries(adminPanelData['vector-decor'])) {
          content = content.replace(
            new RegExp(
              `(<[^>]+data-vector-decor=["']${key}["'][^>]*style=["'])([^"']*?)(url\\(["']?[^"')]+["']?\\))([^"']*?)(["'])`,
              'gi'
            ),
            (match, beforeStyle, styleBeforeUrl, urlPart, styleAfterUrl, afterStyle) =>
              `${beforeStyle}${styleBeforeUrl}url('${path}')${styleAfterUrl}${afterStyle}`
          );
        }
      }

      if (adminPanelData['raster-decor']) {
        for (const [key, paths] of Object.entries(adminPanelData['raster-decor'])) {
          if (paths['1x'] && paths['2x']) {
            const path1x = paths['1x'];
            const path2x = paths['2x'];

            const tagRegex = new RegExp(
              `(<[^>]+data-raster-decor=["']${key}["'][^>]*>)`,
              'gi'
            );

            content = content.replace(tagRegex, (tagMatch) =>
              tagMatch.replace(
                /(-webkit-)?image-set\(url\((['"]?)([^'")]+)\2\)\s+1x,\s+url\((['"]?)([^'")]+)\4\)\s+2x\)/gi,
                (match, prefix, quote1, old1x, quote2) => {
                  const quote = quote1 || quote2 || '\'';
                  const webkitPrefix = prefix || '';
                  return `${webkitPrefix}image-set(url(${quote}${path1x}${quote}) 1x, url(${quote}${path2x}${quote}) 2x)`;
                }
              )
            );
          }
        }
      }

      if (adminPanelData['raster-content']) {
        for (const [key, variants] of Object.entries(adminPanelData['raster-content'])) {
          const webpVariants = variants['webp'];
          const jpgVariants = variants['jpg'] || variants['png'];
          const fallbackFormat = variants['jpg'] ? 'jpg' : 'png';

          if (webpVariants && jpgVariants) {
            const webpDesk1x = webpVariants['desk']['1x'];
            const webpDesk2x = webpVariants['desk']['2x'];
            const webpMob1x = webpVariants['mob']['1x'];
            const webpMob2x = webpVariants['mob']['2x'];

            const jpgDesk1x = jpgVariants['desk']['1x'];
            const jpgDesk2x = jpgVariants['desk']['2x'];
            const jpgMob1x = jpgVariants['mob']['1x'];
            const jpgMob2x = jpgVariants['mob']['2x'];

            const containerRegex = new RegExp(
              `(<[^>]+data-raster-content=["']${key}["'][^>]*>)([\\s\\S]*?)(<\\/[^>]+>)`,
              'gi'
            );

            content = content.replace(containerRegex, (containerMatch, openingTag, innerContent, closingTag) => {
              let updatedContent = innerContent;
              const desktopFallbackType = fallbackFormat === 'jpg' ? 'jpeg' : 'png';

              updatedContent = updatedContent.replace(
                /(<source[^>]*>)/gi,
                (sourceTag) => {
                  const hasMedia = /media=["'][^"']*min-width/i.test(sourceTag);
                  const isWebp = /type=["']image\/webp["']/i.test(sourceTag);
                  const isFallback = new RegExp(`type=["']image/${desktopFallbackType}["']`, 'i').test(sourceTag);

                  if (hasMedia && isWebp) {
                    return sourceTag.replace(
                      /(srcset=["'])([^"']+)\s+1x,\s+([^"']+)\s+2x(["'])/gi,
                      `$1${webpDesk1x} 1x, ${webpDesk2x} 2x$4`
                    );
                  } else if (hasMedia && isFallback) {
                    return sourceTag.replace(
                      /(srcset=["'])([^"']+)\s+1x,\s+([^"']+)\s+2x(["'])/gi,
                      `$1${jpgDesk1x} 1x, ${jpgDesk2x} 2x$4`
                    );
                  } else if (!hasMedia && isWebp) {
                    return sourceTag.replace(
                      /(srcset=["'])([^"']+)\s+1x,\s+([^"']+)\s+2x(["'])/gi,
                      `$1${webpMob1x} 1x, ${webpMob2x} 2x$4`
                    );
                  } else if (!hasMedia && isFallback) {
                    return sourceTag.replace(
                      /(srcset=["'])([^"']+)\s+1x,\s+([^"']+)\s+2x(["'])/gi,
                      `$1${jpgMob1x} 1x, ${jpgMob2x} 2x$4`
                    );
                  }
                  return sourceTag;
                }
              );

              updatedContent = updatedContent.replace(
                /(<img[^>]*?\s+srcset=)(["'])([^"']+?)(\2)/gi,
                (match, before, quote, oldSrcset, afterQuote) => {
                  if (!oldSrcset.includes(' 1x') && oldSrcset.includes(jpgMob2x)) {
                    return match;
                  }
                  return `${before}${quote}${jpgMob2x} 2x${afterQuote}`;
                }
              );

              updatedContent = updatedContent.replace(
                /(<img[^>]*src=["'])([^"']+)(["'])/gi,
                (match, before, oldSrc, after) => `${before}${jpgMob1x}${after}`
              );

              return `${openingTag}${updatedContent}${closingTag}`;
            });
          }
        }
      }

      if (!content || content.trim().length === 0) {
        return callback(new Error(`Content became empty for ${file.path}`), null);
      }

      file.contents = Buffer.from(content);
      callback(null, file);
    },
  });
}

export async function copyAdminPanel() {
  const timestamp = Date.now();
  const adminPanelUrl = pathToFileURL(PATH_TO_ADMIN_PANEL);
  const adminPanelModule = await import(`${adminPanelUrl.href}?t=${timestamp}&v=${Math.random()}`);
  const adminPanelData = adminPanelModule.default;

  return src(`${PATH_TO_SOURCE}**/*.html`)
    .pipe(updateAdminPanelPaths(adminPanelData))
    .pipe(dest(PATH_TO_SOURCE));
}

export function processMarkup () {
  return src(`${PATH_TO_SOURCE}**/*.html`)
    .pipe(htmlmin({ collapseWhitespace: !isDevelopment }))
    .pipe(dest(PATH_TO_DIST))
    .pipe(server.stream());
}


export function processStyles () {
  return src(`${PATH_TO_SOURCE}styles/*.scss`, { sourcemaps: isDevelopment })
    .pipe(plumber())
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss([
      postUrl([
        {
          filter: '**/*',
          assetsPath: '../',
        },
        {
          filter: '**/icons/**/*.svg',
          url: (asset) => asset.url.replace(
            /icons\/(.+?)\.svg$/,
            (match, p1) => `icons/stack.svg#${p1.replace(/\//g, '_')}`
          ),
          multi: true,
        },
      ]),
      lightningcss({
        lightningcssOptions: {
          minify: !isDevelopment,
        },
      })
    ]))
    .pipe(dest(`${PATH_TO_DIST}styles`, { sourcemaps: isDevelopment }))
    .pipe(server.stream());
}

export function processScripts () {
  const gulpEsbuild = createGulpEsbuild({ incremental: isDevelopment });

  return src(`${PATH_TO_SOURCE}scripts/*.js`)
    .pipe(gulpEsbuild({
      bundle: true,
      format: 'esm',
      // splitting: true,
      platform: 'browser',
      minify: !isDevelopment,
      sourcemap: isDevelopment,
      target: browserslistToEsbuild(),
    }))
    .pipe(dest(`${PATH_TO_DIST}scripts`))
    .pipe(server.stream());
}

export function optimizeRaster () {
  const RAW_DENSITY = 2;
  const TARGET_FORMATS = [undefined, 'webp'];

  function createOptionsFormat() {
    const formats = [];

    for (const format of TARGET_FORMATS) {
      for (let density = RAW_DENSITY; density > 0; density--) {
        formats.push(
          {
            format,
            rename: { suffix: `@${density}x` },
            width: ({ width }) => Math.ceil(width * density / RAW_DENSITY),
            jpegOptions: { progressive: true },
          },
        );
      }
    }

    return { formats };
  }

  return src(`${PATH_TO_RAW}images/**/*.{png,jpg,jpeg}`)
    .pipe(sharp(createOptionsFormat()))
    .pipe(dest(`${PATH_TO_SOURCE}images`));
}

export function optimizeVector () {
  return src([`${PATH_TO_RAW}**/*.svg`])
    .pipe(svgo())
    .pipe(dest(PATH_TO_SOURCE));
}

export function createStack () {
  return src(`${PATH_TO_SOURCE}icons/**/*.svg`)
    .pipe(stacksvg())
    .pipe(dest(`${PATH_TO_DIST}icons`));
}

export function copyStatic () {
  return src(PATHS_TO_STATIC, { base: PATH_TO_SOURCE, encoding: false })
    .pipe(dest(PATH_TO_DIST));
}

export function startServer (done) {
  const serveStatic = PATHS_TO_STATIC
    .filter((path) => path.startsWith('!') === false)
    .map((path) => {
      const dir = path.replace(/(\/\*\*\/.*$)|\/$/, '');
      const route = dir.replace(PATH_TO_SOURCE, '/');

      return { route, dir };
    });

  server.init({
    server: {
      baseDir: PATH_TO_DIST
    },
    serveStatic,
    port: 3000,
    cors: true,
    notify: false,
    ui: false,
    open: true,
  }, (err, bs) => {
    if (err || !bs) {
      done(err);
      return;
    }
    bs.addMiddleware('*', (req, res, next) => {
      if (req.url.endsWith('.webmanifest')) {
        res.setHeader('Content-Type', 'application/manifest+json');
      }
      next();
    });
    bs.addMiddleware('*', (req, res) => {
      res.write(readFileSync(`${PATH_TO_DIST}404.html`));
      res.end();
    });
    done();
  });

  watch(`${PATH_TO_SOURCE}**/*.{html,njk}`, series(processMarkup));
  watch(`${PATH_TO_SOURCE}styles/**/*.scss`, series(processStyles));
  watch(`${PATH_TO_SOURCE}scripts/**/*.js`, series(processScripts));
  watch(`${PATH_TO_SOURCE}icons/**/*.svg`, series(createStack, reloadServer));
  watch(PATHS_TO_STATIC, series(reloadServer));
  watch(PATH_TO_ADMIN_PANEL, series(copyAdminPanel, processMarkup));
}

function reloadServer (done) {
  server.reload();
  done();
}

export function removeBuild (done) {
  rmSync(PATH_TO_DIST, {
    force: true,
    recursive: true,
  });
  done();
}

export function buildProd (done) {
  isDevelopment = false;
  series(
    removeBuild,
    copyAdminPanel,
    parallel(
      processMarkup,
      processStyles,
      processScripts,
      createStack,
      copyStatic,
    ),
  )(done);
}

export function runDev (done) {
  series(
    removeBuild,
    copyAdminPanel,
    parallel(
      processMarkup,
      processStyles,
      processScripts,
      createStack,
      copyStatic,
    ),
    startServer,
  )(done);
}
