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

5. Check each page: the first lines should read `<!-- Made in Framer -->` and `<!-- Published <date> -->`, followed by `<head><base href=...>`. Running `grep -o 'nexus.ai.chula.ac.th' index.html | wc -l` should print `2` (the canonical and `og:url` tags), and `grep -c 'data-framer-generated-canonical' index.html` should print `0`. Do the same for the cohort pages.
6. Commit and push to `main`.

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
