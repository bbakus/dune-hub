# Dune Hub

A controller-first home screen for a living-room media center. It launches Jellyfin and streaming services from one TV-friendly interface.

```bash
npm install
npm run dev
```

Open `http://localhost:6969`. Use the arrow keys or Xbox D-pad/left stick to move and Enter or A to select.

> The Xbox Guide button is commonly reserved by the operating system. The hub listens for gamepad button 16 when the browser exposes it; reliable global Home behavior may require OS-level button mapping.

## Services

- Jellyfin: `http://localhost:8096`
- Netflix, Prime Video, YouTube TV, and Disney+ web launchers

The weather, delivery, and server-status dashboard cards are visual placeholders ready to be connected to local APIs.

## Container deployment

The included Compose stack runs both Dune Hub and Jellyfin with automatic restarts. Jellyfin state and media stay outside the containers.

```bash
cp .env.example .env
# Edit .env: use your existing Jellyfin config, cache, and media paths.
docker compose config
docker compose up -d --build
```

Compose deliberately requires both `MEDIA_PATH_LOCAL` and `MEDIA_PATH_EXTERNAL`; it will not start Jellyfin with accidental empty media mounts. Both paths are mounted read-only at the same absolute locations inside the container, preserving existing Jellyfin library definitions. Paths are case-sensitive: this system uses `/home/bbakus/Arrakeen` and `/mnt/Gola/Media`.

If this machine has no `/dev/dri/renderD128`, remove the `devices` and `group_add` sections before starting.

Useful operations:

```bash
docker compose ps
docker compose logs -f
docker compose restart
docker compose pull jellyfin
docker compose up -d --build
```

### Matching Jellyfin theme

The hub serves the local Abyss checkout plus Dune's color/focus overrides. In Jellyfin, open **Dashboard → General → Custom CSS** and enter:

```css
@import url('http://ix.local:6969/jellyfin/dune.css');
```

Use the media center's LAN hostname or IP address, not `localhost`: in a remote browser, `localhost` refers to the viewing device. The theme stays available whenever the Hub container is healthy.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
