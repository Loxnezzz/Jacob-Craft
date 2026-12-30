# The title film

The moving picture behind the title screen is a short film of the game (`assets/title.webm`), with a still (`assets/title.jpg`) that shows
until it plays. Playing a small video costs a computer far less than building and drawing a world.

To record it again you need Node, Playwright and ffmpeg.

1. Serve the game: `python -m http.server 8123` in the `JacobCraft` folder.
2. Record each scene to a folder of pictures. Every frame is drawn on its own, so a slow computer only takes longer:

```
node tools/film.mjs island 4 frames/island
node tools/film.mjs castle 4 frames/castle
node tools/film.mjs ship 4 frames/ship
node tools/film.mjs pagoda 4 frames/pagoda
node tools/film.mjs storm 4 frames/storm
```

   Add `probe` at the end to draw only the first, middle and last frame while you are choosing camera moves. The scenes are listed at the
   top of `tools/film.mjs`.
3. Join them with `sh tools/film.sh frames`. It fades each scene into the next, and the last into the first so that the film loops.
4. Rebuild the one-file game: `node tools/build.mjs`. The film is packed inside it, so keep it under about 3 MB.
