# Prateek Tammisetty

[Live portfolio](https://prateektammisetty.vercel.app/)

The current site lives in `portfolio_website/site`. Vercel uses `portfolio_website` as its project root. The previous Next.js implementation remains available under `src`.

Run the following inside `portfolio_website` to preview the production output.

```sh
node publish.mjs
python -m http.server 8124 --bind 127.0.0.1 --directory dist
```

The prebuilt script and local fonts are committed. To edit the animation, change `site/source.js` and regenerate the browser bundle from the site folder using Three.js 0.188.0 and esbuild 0.28.2.

```sh
npx esbuild source.js --bundle --minify --outfile=motion.js
```

The deployment copies the original certificate files into the output and retains the old résumé URL.
