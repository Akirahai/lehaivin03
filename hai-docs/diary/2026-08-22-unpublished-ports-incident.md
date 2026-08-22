# 2026-08-22 (evening) — "I can't load the page": unpublished container ports

**Symptom:** the dev server logs looked completely healthy — `Server running... press ctrl-c to
stop.`, `Server address: http://0.0.0.0:8080/lehaivin03.github.io/` — but the browser couldn't
load anything.

**Status:** fixed, and the failure mode is now documented in `hai-docs/Quick_Start.md`.

---

## 1. Diagnosis

The server was never the problem. From inside the container it answered fine:

```
docker exec <container> curl -o /dev/null -w "%{http_code}" http://127.0.0.1:8080/lehaivin03.github.io/
200
```

From the host, every request failed to connect — curl returned `000`, not even a 404. The tell
was in `docker ps`:

```
PORTS:  8080/tcp, 35729/tcp                    ← what it showed
PORTS:  0.0.0.0:8080->8080/tcp, ...            ← what it should show
```

No arrow. The ports were **exposed but not published**, so nothing was bound on the Windows
host. Confirmed directly:

```
docker inspect -f '{{json .NetworkSettings.Ports}}' <container>
{"35729/tcp":[],"8080/tcp":[]}       ← empty arrays = unpublished
```

## 2. Cause

The container had not been created by `docker compose up` from the repo root. Its labels gave
it away:

```
compose project: 35b074efe7a1485c57fb5213cb72652ffc06d21cde4d3b62cf3e45b2500c525d
working dir:     /mnt/wsl/docker-desktop-bind-mounts/Ubuntu/35b074…
```

That path is Docker Desktop's internal bind-mount staging directory, not the project. Ruled out
two other suspects while diagnosing:

- The `docker-compose.yml` in the mounted tree **does** declare `ports: - 8080:8080`, so the
  compose file wasn't the issue.
- The mount **was** the real repo (checked for a marker: `assets/css/main.scss` was present with
  the CV block), so it wasn't a stale or wrong tree either.

So the container was created some other way — Docker Desktop's Run button without a port
mapping, or `docker start` on a container originally made without `-p`.

## 3. Fix

**Port bindings are fixed at container-creation time and cannot be added to an existing
container.** No amount of restarting helps; it has to be recreated:

```bash
docker rm -f <container>
docker compose up -d          # from the repo root
```

Recreated as `my-folio-jekyll-1` with `0.0.0.0:8080->8080/tcp`. All six pages verified 200 from
the host.

## 4. Documentation added

`hai-docs/Quick_Start.md`:

- Step 1 and step 3 now say to check for the **arrow** in the `PORTS` column, called out as the
  thing that decides whether the site is reachable at all.
- Step 2 gained the WSL path (`/mnt/c/Users/lehai/...`) and an explicit warning never to run
  compose from `/mnt/wsl/docker-desktop-bind-mounts/...`.
- New troubleshooting entry for unpublished ports, including the `docker inspect` check and the
  fact that recreation is mandatory.
- New table distinguishing the three failure modes, which look alike in a browser but are
  unrelated:

  | Symptom | Cause |
  | ------- | ----- |
  | Connection refused / hangs, no HTTP response | Ports not published — recreate |
  | HTTP 404 page loads | Wrong URL — needs the `/lehaivin03.github.io/` baseurl |
  | Container missing from `docker ps` | It exited — check logs for the `_config.yml` watch error |

- The "Editing while the server is running" section now warns that `_config.yml` hot-reload only
  works when the container was started via compose from the repo root, and that when it isn't,
  config edits are **silently ignored** with no error anywhere. (This bit us earlier today —
  a `footer_text` fix appeared not to work for a while.)

Both documented commands were run against the healthy container to confirm they produce the
output the doc claims.
