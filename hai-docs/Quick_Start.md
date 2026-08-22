# Quick Start: Running the Dev Server

## Start the server

1. **Check nothing's already running/holding the port:**

   ```bash
   docker ps -a
   ```

   If you see a healthy container already `Up` **and showing `0.0.0.0:8080->8080/tcp`**, you're done — skip to step 4. If you see stopped/orphaned containers, or one whose ports show as bare `8080/tcp` with no arrow, remove it first:

   ```bash
   docker rm -f <container_name_or_id>
   ```

2. **Start it, always from the repo root** (`My-Folio/`) so the bind mount, port publishing, and compose naming all line up:

   ```bash
   docker compose up -d
   ```

   From WSL, the repo root is the `/mnt/c/...` path, not a Docker-internal one:

   ```bash
   cd /mnt/c/Users/lehai/Downloads/Summer_Work/My-Folio
   docker compose up -d
   ```

   Never run compose from `/mnt/wsl/docker-desktop-bind-mounts/...`. That's Docker Desktop's internal staging directory — it produces a hash-named project like `35b074…-jekyll-1` instead of `my-folio-jekyll-1`, and things break in confusing ways.

3. **Confirm it's healthy** — two separate checks, both matter:

   ```bash
   docker compose ps
   ```

   The `PORTS` column must show the **arrow**. This is what decides whether you can reach the site at all:

   ```
   0.0.0.0:8080->8080/tcp     ✓ published — reachable from the browser
   8080/tcp                   ✗ exposed only — nothing is listening on localhost
   ```

   Then check Jekyll actually finished building:

   ```bash
   docker compose logs --tail=50
   ```

   Look for `Server running... press ctrl-c to stop.`

4. **View the site** (baseurl is `/lehaivin03.github.io` per this site's `_config.yml`):

   ```
   http://localhost:8080/lehaivin03.github.io/
   ```

5. **When done:**

   ```bash
   docker compose down
   ```

## Editing while the server is running

- **Content, layout, Sass, assets** — auto-picked up by the poller, browser auto-refreshes via LiveReload (port `35729`, also mapped). No command needed.
- **`_config.yml`** — the entry script's `inotifywait` loop restarts Jekyll automatically (a few seconds of downtime), still no manual action needed. **But only if the container was started with `docker compose up -d` from the repo root.** Jekyll's `--watch` deliberately ignores `_config.yml`, so if that loop isn't working, config edits are silently never applied — the site keeps serving the old values with no error anywhere. If a `_config.yml` change doesn't show up, `docker compose restart`.
- **`Gemfile` / `Gemfile.lock`** — **not** automatic. Run:

  ```bash
  docker compose exec jekyll bash
  bundle install
  ```

  then restart Jekyll inside the container.

## Troubleshooting

- **Browser can't connect at all** (connection refused / hangs — not a 404) **and `docker ps` shows `8080/tcp` without an arrow** — the container was created without published ports, so nothing is bound on the host even though the server is running fine inside. Confirm with:

  ```bash
  docker inspect -f '{{json .NetworkSettings.Ports}}' <container_name>
  ```

  Empty arrays (`{"8080/tcp":[],"35729/tcp":[]}`) mean unpublished. **Port bindings are fixed when a container is created and cannot be added to an existing one** — so recreate it:

  ```bash
  docker rm -f <container_name>
  docker compose up -d          # from the repo root
  ```

  Usual cause: the container was started by Docker Desktop's Run button without a port mapping, or by `docker start` on a container originally created without `-p` — rather than by `docker compose up` from the repo root.

- **`port is already allocated`** — an old/stray container is already bound to 8080. Run `docker ps -a`, remove the offending container (`docker rm -f <name>`), then retry `docker compose up -d`.

- **Container exits right after "Entry point script running"** with `Couldn't watch _config.yml: No such file or directory` — the container wasn't started with the repo bind-mounted (e.g. it has a random Docker-generated name like `nice_darwin` instead of `my-folio-jekyll-1`). Remove it and restart with `docker compose up -d` from the repo root so `.:/srv/jekyll` mounts correctly.

- **404 at `http://localhost:8080/`** — the site is served under a baseurl path, not the bare root. Use `http://localhost:8080/lehaivin03.github.io/`.

### Telling the three failure modes apart

They look similar in a browser but are completely different problems:

| Symptom | Cause |
| ------- | ----- |
| Connection refused / hangs, no HTTP response | Ports not published — recreate the container |
| HTTP **404** page loads | Wrong URL — you need the `/lehaivin03.github.io/` baseurl |
| Container not in `docker ps` at all | It exited — check `docker compose logs` for the `_config.yml` watch error |
