# Freddy Waff: Production Designer portfolio

A one-page portfolio site. Visitors see a grid of film posters. Clicking a poster opens a pop-up with stills, credits and a trailer.

It is plain HTML, CSS and JavaScript. There is no WordPress, database, plugins or build step: edit a file, upload it, done.

**Status:** mockup, awaiting Freddy's review. See [Before launch](#before-launch).

## Files

| File | What it holds |
|---|---|
| `index.html` | All the text: films, credits, About, Contact |
| `404.html` | The "Scene Missing" page, shown when an address does not exist |
| `.htaccess` | Server settings: the 404 page, and redirects from the old film pages. Hidden on a Mac: press Cmd+Shift+. in Finder to see it |
| `style.css` | Colors, fonts and layout |
| `script.js` | The pop-up, stills slider and trailer player |
| `img/` | All images, in WebP format, except the site icon (PNG) and social preview (JPG) |
| `README.md` | These notes. Do not upload to the live site |

## Preview on your computer

From this folder, run:

```sh
python3 -m http.server 8123 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8123>. Press Ctrl+C to stop. Use this rather than double-clicking `index.html`, because YouTube trailers may not play from a file opened directly.

## Common updates

### Edit a film's credits

Find the film's title in `index.html`. Its credits are just below, inside `<div class="credits" hidden>`.

### Add a film

1. Choose a short name (the "slug"): lowercase, with hyphens, such as `new-film`.
2. Add the images to `img/`:
   - `new-film-poster.webp`
   - `new-film-1.webp`, `new-film-2.webp` and so on, with no gaps in the numbers
3. In `index.html`, paste this inside `<ul class="grid">` where the film should appear:

```html
<li class="film" id="new-film" data-slug="new-film" data-yt="YOUTUBE_ID" data-stills="8">
  <a href="#new-film" aria-haspopup="dialog">
    <span class="poster"><img src="img/new-film-poster.webp" alt="" width="600" height="900" loading="lazy"></span>
    <span class="film-title">New Film</span>
  </a>
  <div class="credits" hidden>
    <dl><dt>Director</dt><dd>Name</dd><dt>Writer</dt><dd>Name</dd><dt>Cast</dt><dd><ul><li>Name</li><li>Name</li></ul></dd></dl>
  </div>
</li>
```

4. Replace every `new-film` with the slug, and fill in the rest:
   - `data-yt`: the YouTube video ID, the part after `v=` in the video's address
   - `data-stills`: the number of stills

Every film needs a trailer ID. The Play Trailer button always shows.

### Reorder or remove a film

Move or delete its whole `<li class="film">…</li>` block. The page order also sets the Previous Film / Next Film order.

### Change the stills

- **Replace one:** save the new image under the same file name.
- **Add or remove:** keep the numbers in sequence from 1, then update `data-stills`. Films can have different counts.
- **Choose the opening still:** make it number 1.

### Change a trailer

Replace the film's `data-yt` value. The video's owner must allow embedding, so play it once to check.

### Change the color

Edit `--red` and `--red-hover` at the top of `style.css`. Button text is black, so keep the color bright enough to read against.

## Image sizes

| Image | Target size |
|---|---|
| Stills | 1920 px wide, height to suit the film's shape |
| Posters | 800 × 1200 px |
| Hero (`hero-crossed.webp`) | 1400 × 1400 px, on a pure black background |
| Social preview (`social-preview.jpg`) | 1200 × 630 px, JPG |

- Use 8 to 12 stills per film.
- Export as sRGB, WebP, quality about 80. The ppi/dpi setting makes no difference on the web.
- Do not enlarge smaller images. It adds file size, not detail.
- Many current images came from the old site and are smaller than these targets.

To convert with `cwebp` (`brew install webp`), for an original wider than 1920 px:

```sh
cwebp -q 80 -resize 1920 0 original.jpg -o new-film-1.webp
```

For smaller originals, leave out `-resize 1920 0`.

## Good to know

- **Direct links:** add `#` and the slug to the site address to open a film, for example `/#unhinged`. Changing a slug breaks links already shared.
- **Trailers:** they play inside the page, and YouTube is only contacted after someone presses Play. Captions start off, and the player's CC button turns them on when the video has them. When a trailer ends, the stills return.
- **Outside services:** YouTube (trailers) and Google Fonts (Archivo Black, Average Sans and Jost).

## Accessibility

Please keep these when editing:

- Everything works by keyboard: Tab, Enter, Esc, and the left and right arrows for stills.
- Each poster's `alt=""` is deliberate, because the film title beside it already names the link.
- Motion is reduced for visitors who ask their device for that.
- Stills are described only as "Still 1 from Unhinged". Real descriptions would be a worthwhile improvement.

The mockup had no automated accessibility errors (axe) when last tested. Automated tools catch only some problems, so also check by keyboard after larger changes.

## Before launch

**Freddy to confirm**

- [ ] Films, order and opening stills
- [ ] Credits and About text
- [ ] Contact details and phone numbers
- [ ] Any new images

**In `index.html`**

- [x] Remove "(mockup)" from the `<title>`
- [x] Remove `<meta name="robots" content="noindex">`, or search engines will not list the site
- [x] Add a page description, social preview image and site icon

**On the server**

- [ ] Take a full backup of the WordPress files and database, and keep a copy off the server
- [ ] Check the redirects in `.htaccess`: `/unhinged/` should open *Unhinged*. Both freddywaff.com and fredrickwaff.com show the site, and visitors stay on the name they used
- [ ] Upload `index.html`, `404.html`, `.htaccess`, `style.css`, `script.js` and `img/`
- [ ] Check that WordPress's old `index.php` does not take over from the new page. Our `.htaccess` replaces WordPress's, so look in the old one for anything still needed first

**After it is live**

- [ ] Open every film and play every trailer
- [ ] Visit a made-up address, such as `/nothing-here`, and check that the 404 page shows
- [ ] Text the link to yourself and check that the preview image shows
- [ ] Test on a phone, including both call buttons
- [ ] Check that both freddywaff.com and fredrickwaff.com reach the new site over https

## Updating the live site

1. Download a copy of the live file first, so you can go back.
2. Upload only the files you changed, by SFTP or the host's file manager.
3. Reload the page. If the old version shows, do a hard refresh (Cmd+Shift+R or Ctrl+F5).
