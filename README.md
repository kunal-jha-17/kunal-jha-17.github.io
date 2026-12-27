# kunal-jha.me

My portfolio: a 3D, scroll-driven site about what I build and the hackathons behind it.

**Live:** https://kunal-jha.me

## What's inside

- An opening scene where the photo and the name share one space, with a light and dark pull cord
- A 3D reel of three projects: DARKROOM, TRAILMARK and NexusReach
- A hackathon wall with gates that open. It was modelled and lit in Blender, then baked into textures so it also runs on phones
- A timeline that rewinds, and a résumé viewer
- A plain version for browsers without WebGL, and reduced motion for people who ask for it

## Structure

```
index.html    page and styles
js/           scenes, scrolling, project data, gate geometry
img/          photos, screenshots, certificates, baked textures
fonts/        Archivo
audio/        gate sound
files/        résumé (PDF)
lib/          three.js
```

## Run it locally

There is no build step. JavaScript modules need a server, so opening the file directly won't work:

```
python3 -m http.server
```

Then open http://localhost:8000.

## Credits

[three.js](https://threejs.org) (MIT), [Archivo](https://fonts.google.com/specimen/Archivo) (OFL), [Font Awesome](https://fontawesome.com) brand icons (CC BY 4.0).

The photos, certificates and résumé are not licensed for reuse.
