// T-149: the blog index and the home page must be built from feed.xml.
//
// Run: node --test tests/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(path.join(root, p), 'utf8')

const unescapeXml = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

// The feed is the only list. Newest first, as published.
function feedPosts() {
  const feed = read('feed.xml')
  return [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, body]) => {
    const link = body.match(/<link>([^<]+)<\/link>/)[1]
    const title = unescapeXml(body.match(/<title>([\s\S]*?)<\/title>/)[1]).trim()
    const date = link.match(/\/blog\/(\d{4}-\d{2}-\d{2})\/$/)?.[1]
    assert.ok(date, `feed item has no dated post page: ${link}`)
    return { date, link, title }
  })
}

const between = (html, start, end) => {
  const a = html.indexOf(start)
  const b = html.indexOf(end)
  assert.ok(a >= 0 && b > a, `missing markers ${start} .. ${end}`)
  return html.slice(a + start.length, b)
}

test('the index and home page are generated from feed.xml', () => {
  // Fails when no build exists, or when a hand edit made a page differ from
  // what the feed says. That is the fault T-149 fixes.
  const out = execFileSync(process.execPath, ['scripts/build-blog-lists.mjs', '--check'], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.match(out, /match|already/i)
})

test('the blog index names the newest feed post as its first item', () => {
  const posts = feedPosts()
  const all = between(read('blog/index.html'), '<!-- POSTS:ALL:START -->', '<!-- POSTS:ALL:END -->')
  const dated = [...all.matchAll(/<article id="post-(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1])

  assert.equal(dated[0], posts[0].date, 'first item on /blog/ is not the newest post in the feed')
  assert.deepEqual(dated, posts.map((p) => p.date), '/blog/ is not in feed order, newest first')

  const firstArticle = all.slice(0, all.indexOf('</article>'))
  assert.ok(
    firstArticle.includes(posts[0].title),
    `first item on /blog/ does not name "${posts[0].title}"`,
  )
})

test('the home page names the newest feed post as its first item', () => {
  const posts = feedPosts()
  const latest = between(read('index.html'), '<!-- POSTS:LATEST:START -->', '<!-- POSTS:LATEST:END -->')
  const dated = [...latest.matchAll(/\/blog\/(\d{4}-\d{2}-\d{2})\//g)].map((m) => m[1])

  assert.equal(dated[0], posts[0].date, 'first item on / is not the newest post in the feed')
  assert.ok(latest.includes(posts[0].title), `first item on / does not name "${posts[0].title}"`)
})

test('every post in the feed is reachable from the blog index', () => {
  const index = read('blog/index.html')
  for (const post of feedPosts()) {
    const page = new URL(post.link).pathname
    assert.ok(index.includes(`href="${page}"`), `/blog/ has no link to ${page}`)
  }
})

test('one new post in the feed puts both pages in order, with no second edit', () => {
  const tmp = mkdtempSync(path.join(tmpdir(), 't-149-'))

  // A copy of the site with one more post, added only to the feed.
  for (const file of ['index.html', 'blog/index.html', 'feed.xml']) {
    mkdirSync(path.dirname(path.join(tmp, file)), { recursive: true })
    copyFileSync(path.join(root, file), path.join(tmp, file))
  }
  for (const post of feedPosts()) {
    mkdirSync(path.join(tmp, 'blog', post.date), { recursive: true })
    writeFileSync(path.join(tmp, 'blog', post.date, 'index.html'), '<!doctype html><title>Test post</title>')
  }
  mkdirSync(path.join(tmp, 'blog', '2026-12-13'), { recursive: true })
  writeFileSync(path.join(tmp, 'blog', '2026-12-13', 'index.html'), '<!doctype html><title>Test post</title>')

  const feed = readFileSync(path.join(tmp, 'feed.xml'), 'utf8').replace(
    /(\s*)(<item>)/,
    `$1<item>$1  <title>December 13, 2026: Test post</title>$1  <link>https://connortrue.github.io/blog/2026-12-13/</link>$1  <description>&lt;p&gt;A test paragraph.&lt;/p&gt;</description>$1</item>$1$2`,
  )
  writeFileSync(path.join(tmp, 'feed.xml'), feed)

  execFileSync(process.execPath, [path.join(root, 'scripts/build-blog-lists.mjs'), '--root', tmp], {
    encoding: 'utf8',
  })

  const index = readFileSync(path.join(tmp, 'blog/index.html'), 'utf8')
  const firstArticle = index.slice(index.indexOf('<!-- POSTS:ALL:START -->')).match(/post-(\d{4}-\d{2}-\d{2})/)
  assert.equal(firstArticle?.[1], '2026-12-13', '/blog/ did not move the new post to the top')

  const home = readFileSync(path.join(tmp, 'index.html'), 'utf8')
  const latest = home.slice(home.indexOf('<!-- POSTS:LATEST:START -->'), home.indexOf('<!-- POSTS:LATEST:END -->'))
  assert.match(latest, /\/blog\/2026-12-13\//, 'the home page did not take the new post')
  assert.match(latest, /December 13, 2026: Test post/, 'the home page does not name the new post')

  rmSync(tmp, { recursive: true, force: true })
})
