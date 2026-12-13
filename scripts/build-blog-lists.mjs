#!/usr/bin/env node
// T-149: build the post list on /blog/ and the newest post on / from feed.xml.
//
// feed.xml is the only list of posts. One publish adds a feed item, and this
// script writes both pages from it, newest first, so the three places cannot
// drift apart again. It never writes feed.xml.
//
// Usage:
//   node scripts/build-blog-lists.mjs             write the pages
//   node scripts/build-blog-lists.mjs --check     write nothing, fail if stale
//   node scripts/build-blog-lists.mjs --root DIR  build another copy (for tests)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
let root = path.resolve(here, '..')
let check = false

for (let i = 2; i < process.argv.length; i += 1) {
  const arg = process.argv[i]
  if (arg === '--check') check = true
  else if (arg === '--root') root = path.resolve(process.argv[++i] ?? '')
  else {
    console.error(`Unknown option: ${arg}`)
    process.exit(2)
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DATED_PAGE = /\/blog\/(\d{4})-(\d{2})-(\d{2})\/$/

const unescapeXml = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const fail = (message) => {
  console.error(message)
  process.exit(1)
}

// The feed, newest first. Its order is checked; a page that disagrees with it
// means the three places were edited by hand again.
function readFeed() {
  const file = path.join(root, 'feed.xml')
  if (!existsSync(file)) fail(`Missing ${file}`)
  const xml = readFileSync(file, 'utf8')

  const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, body]) => {
    const link = body.match(/<link>([^<]+)<\/link>/)?.[1]
    const title = body.match(/<title>([\s\S]*?)<\/title>/)?.[1]
    const description = body.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? ''
    if (!link || !title) fail(`Feed item is missing a link or a title:\n${body.slice(0, 200)}`)

    const dated = link.match(DATED_PAGE)
    if (!dated) fail(`Feed item is not a dated post page: ${link}`)
    const [, y, m, d] = dated

    return {
      date: `${y}-${m}-${d}`,
      link,
      path: `/blog/${y}-${m}-${d}/`,
      label: `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`,
      title,
      titleHtml: escapeHtml(unescapeXml(title)),
      firstParagraph: unescapeXml(description).match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '',
    }
  })

  if (posts.length === 0) fail('feed.xml has no items')

  const seen = new Set()
  for (const post of posts) {
    if (seen.has(post.date)) fail(`feed.xml has two items for ${post.date}`)
    seen.add(post.date)
  }

  const newestFirst = [...posts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  if (newestFirst.some((post, i) => post.date !== posts[i].date)) {
    fail('feed.xml is not in newest-first order')
  }

  // A page and its feed item are one publish. A page with no item, or an item
  // with no page, means a publish left one of the three places behind.
  const blogDir = path.join(root, 'blog')
  const pages = readdirSync(blogDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d{4}-\d{2}-\d{2}$/.test(entry.name))
    .map((entry) => entry.name)

  for (const post of posts) {
    if (!pages.includes(post.date)) fail(`feed.xml has ${post.date} but blog/${post.date}/index.html is missing`)
  }
  for (const page of pages) {
    if (!seen.has(page)) fail(`blog/${page}/index.html is not in feed.xml, so it cannot show on the site`)
  }

  return newestFirst
}

const replaceRegion = (html, start, end, body) => {
  const a = html.indexOf(start)
  const b = html.indexOf(end)
  if (a < 0 || b < a) fail(`Missing markers ${start} .. ${end}`)
  return html.slice(0, a + start.length) + body + html.slice(b)
}

// The old-link map on /blog/ is one line per post. It has no markers, so this
// finds the object by its declaration and keeps everything outside it.
const replaceMap = (html, body) => {
  const open = 'const postPages = {'
  const a = html.indexOf(open)
  const b = html.indexOf('\n      }', a)
  if (a < 0 || b < a) fail(`Missing ${open} in blog/index.html`)
  return html.slice(0, a + open.length) + `\n${body}${html.slice(b)}`
}

const allBlock = (posts) =>
  posts
    .map((post) =>
      [
        `        <article id="post-${post.date}" class="border-t border-line pt-8">`,
        `          <p class="font-mono text-[12px] tracking-[-0.01em] text-muted"><a href="${post.path}" class="hit-y transition-colors hover:text-ink">${post.label}</a></p>`,
        `          <h2 class="mt-2 max-w-[34ch] text-[22px] leading-[1.25] font-semibold tracking-[-0.01em] text-ink sm:text-[26px]">`,
        `            <a href="${post.path}" class="transition-colors hover:text-accent">${post.titleHtml}</a>`,
        `          </h2>`,
        `        </article>`,
      ].join('\n'),
    )
    .join('\n')

const latestBlock = (post) =>
  [
    `        <article class="mt-6">`,
    `          <p class="font-mono text-[12px] tracking-[-0.01em] text-muted">${post.label}</p>`,
    `          <h3 class="mt-2 max-w-[34ch] text-[32px] leading-[1.1] font-bold tracking-[-0.01em] text-ink sm:text-[46px] sm:leading-[1.06]">`,
    `            <a href="${post.path}" class="transition-colors hover:text-accent">${post.titleHtml}</a>`,
    `          </h3>`,
    `          <div class="t50-measure mt-4 space-y-4 text-[16.5px] leading-[1.65] text-prose sm:text-[17px] sm:leading-[1.7]">`,
    `            <p>${post.firstParagraph}</p>`,
    `          </div>`,
    `          <p class="mt-4 text-[16.5px] leading-[1.65] sm:text-[17px] sm:leading-[1.7]">`,
    `            <a`,
    `              href="${post.path}"`,
    `              class="text-accent underline decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-accent-hover"`,
    `              >Read the full post</a`,
    `            >`,
    `          </p>`,
    `        </article>`,
  ].join('\n')

const mapBlock = (posts) => posts.map((post) => `        'post-${post.date}': '${post.path}',`).join('\n')

const apply = (file, edit) => {
  const before = readFileSync(file, 'utf8')
  const after = edit(before)
  if (before === after) return null
  if (!check) writeFileSync(file, after)
  return path.relative(root, file)
}

const posts = readFeed()

const targets = [
  [
    'blog/index.html',
    (html) =>
      replaceRegion(html, '<!-- POSTS:ALL:START -->', '<!-- POSTS:ALL:END -->', `\n${allBlock(posts)}\n        `),
  ],
  [
    'index.html',
    (html) =>
      replaceRegion(
        html,
        '<!-- POSTS:LATEST:START -->',
        '<!-- POSTS:LATEST:END -->',
        `\n${latestBlock(posts[0])}\n        `,
      ),
  ],
  ['blog/index.html', (html) => replaceMap(html, mapBlock(posts))],
]

const changed = []
for (const [file, edit] of targets) {
  const full = path.join(root, file)
  if (!existsSync(full)) fail(`Missing ${full}`)
  const name = apply(full, edit)
  if (name && !changed.includes(name)) changed.push(name)
}

if (check) {
  if (changed.length) fail(`Not built from feed.xml: ${changed.join(', ')}. Run node scripts/build-blog-lists.mjs`)
  console.log(`The blog index and the home page match feed.xml (${posts.length} posts, newest ${posts[0].date}).`)
} else {
  console.log(changed.length ? `Updated ${changed.join(', ')} from feed.xml.` : 'Already matches feed.xml.')
}
