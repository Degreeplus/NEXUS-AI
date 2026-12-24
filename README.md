# NEXUS AI website

The site for NEXUS AI (AI Leadership Immersion by Chula). The pages are designed in Framer and served as static HTML from our own Cloud Run service.

## Pages

| File | URL path | Content |
|---|---|---|
| `index.html` | `/` | Homepage |
| `alumni-cohort1.html` | `/alumni-cohort1` | Alumni, cohort 1 |
| `alumni-cohort2.html` | `/alumni-cohort2` | Alumni, cohort 2 |

The old `/alumni` page was removed. `nginx.conf` permanently redirects `/alumni`, `/alumni/`, `/alumni.html` and `/alumni/index.html` to `/alumni-cohort2`. When a new cohort page is added, change that redirect to point to it.

Framer's published site is `https://streamlined-wonders-781944.framer.app/`. Images, scripts and fonts load from Framer's CDN (`framerusercontent.com`). The pages therefore need that site to stay published.

These are set in Framer and come with each export, so don't add them by hand:
- Google Tag Manager (`GTM-WLX9JLZQ`) and the Google site-verification tag: Framer → Site Settings → Custom Code.
- The Apply Now / Download Brochure popup (HubSpot form) and the `cta-apply` / `cta-brochure` button classes.

## Updating the site

1. Edit the design in Framer and click **Publish**.
2. Download the published pages. Use `curl`, not "Save Page As" in a browser: a browser save drops Framer's scripts, which breaks the popups, the mobile layout and the menu.

   ```sh
   SITE=https://streamlined-wonders-781944.framer.app
   for p in alumni-cohort1 alumni-cohort2; do curl -sL "$SITE/$p" -o "$p.html"; done
   curl -sL "$SITE/" -o index.html
   ```

3. Add the `<base href>` tag back to each page, right after `<head>`:

   ```sh
   SITE=https://streamlined-wonders-781944.framer.app
   sed -i '' "s|^<head>\$|<head><base href=\"$SITE/\">|" index.html
   for p in alumni-cohort1 alumni-cohort2; do
     sed -i '' "s|^<head>\$|<head><base href=\"$SITE/$p\">|" "$p.html"
   done
   ```

   (`sed -i ''` is the macOS form; on Linux use `sed -i`.)

4. Point the canonical and `og:url` tags to our domain. Framer writes its own `framer.app` address there, which would make Google index the Framer copy instead of our site:

   ```sh
   for f in index.html alumni-cohort1.html alumni-cohort2.html; do
     sed -i '' -E 's#(<link rel="canonical" href=|<meta property="og:url" content=)"https://streamlined-wonders-781944\.framer\.app/#\1"https://nexus.ai.chula.ac.th/#g' "$f"
     sed -i '' -E 's#(<link rel="canonical" href="https://nexus\.ai\.chula\.ac\.th/[^"]*") data-framer-generated-canonical>#\1>#' "$f"
   done
   ```

   The second `sed` removes Framer's `data-framer-generated-canonical` marker. Without it, Framer's scripts treat the tag as our own and leave it alone; with it, they reset it to framer.app after the page loads.

   Leave `<base href>` pointing to framer.app: the page scripts need it to load.

5. If the homepage popup is running (see "Homepage popup" below), add its loader line back to `index.html`.
6. Check each page: the first lines should read `<!-- Made in Framer -->` and `<!-- Published <date> -->`, followed by `<head><base href=...>`. Running `grep -o 'nexus.ai.chula.ac.th' index.html | wc -l` should print `2` (the canonical and `og:url` tags), and `grep -c 'data-framer-generated-canonical' index.html` should print `0`. Do the same for the cohort pages.
7. Commit and push to `main`.

## Homepage popup

The homepage shows an event poster in a popup, currently the NEXUS AI 3 Open House "AI 2027: The Race to Scale" on 8 Jan 2027. Its burgundy button opens the HubSpot registration form in a second popup.

- `assets/open-house-ai2027.jpg`: the poster (1280×1600 JPEG).
- `assets/seminar-popup.js`: the popup code. The settings are at the top under `CONFIG`: image, button text, form link, and `hideAfter`, the date and time after which the popup stops showing.
- It shows on every visit to the homepage.
- It sends Google Tag Manager events: `seminar_popup_view`, `seminar_popup_register_click`, `seminar_popup_close` and `seminar_form_close`.
- `index.html` loads it with one line inside the `bodyEnd` comment block. Framer's download doesn't include this line, so add it back after each update:

  ```html
  <script>(function(){var s=document.createElement("script");s.src=new URL("assets/seminar-popup.js",location.href).href;document.body.appendChild(s)})()</script>
  ```

  It builds the address from `location.href` (the page's real address), so the file loads from our own domain, and also when `index.html` is opened directly from disk. A plain `assets/...` path would load from framer.app because of the `<base href>`.

To change the event, replace the image and update `CONFIG`. To remove the popup, delete the loader line from `index.html`.

## Deployment

Every push to `main` deploys automatically (`.github/workflows/deploy.yml`):
- GitHub Actions builds the Docker image (`Dockerfile`): nginx 1.27 serving the files in this folder.
- The image deploys to Cloud Run, service `nexus-ai`, region `asia-southeast1`.
- `nginx.conf` serves `/alumni-cohort1` from `alumni-cohort1.html` (the `.html` is optional) and blocks hidden files such as `.git`.

To check a deploy, open the repo's **Actions** tab on GitHub.

To undo a bad deploy, revert the commit and push: `git revert <commit>` then `git push origin main`.

## Run locally

```sh
docker build -t nexus-ai . && docker run --rm -p 8080:8080 nexus-ai
```

Then open http://localhost:8080.
