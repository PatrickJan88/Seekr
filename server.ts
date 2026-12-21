import path from "path";
import express from "express";

function resolvePort(): number {
  const portFlagEq = process.argv.find((arg) => arg.startsWith("--port="));
  if (portFlagEq) {
    const parsed = Number(portFlagEq.slice("--port=".length));
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const portArgIdx = process.argv.indexOf("--port");
  if (portArgIdx !== -1 && process.argv[portArgIdx + 1]) {
    const parsed = Number(process.argv[portArgIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  // In AI Studio development, internal nginx proxy routes traffic to port 3000.
  // In cloud deployments like Render or external production containers, bind to process.env.PORT.
  if (process.env.RENDER || (!process.env.APPLET_ID && process.env.PORT)) {
    return Number(process.env.PORT) || 3000;
  }
  return 3000;
}

function startServer() {
  const app = express();
  const PORT = resolvePort();

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Immediate health check endpoint (responds before lazy routes or Vite initialize)
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  let apiBundlePromise: Promise<{ router: express.Router; warmUpMarketCache: () => void }> | null = null;
  const ensureApiRoutes = () => {
    if (!apiBundlePromise) {
      apiBundlePromise = import("./src/server/registerRoutes").then(({ registerApiRoutes }) => {
        const router = express.Router();
        const { warmUpMarketCache } = registerApiRoutes(router);
        return { router, warmUpMarketCache };
      });
      apiBundlePromise.catch((err) => {
        console.error("Failed to initialize API routes:", err);
        apiBundlePromise = null;
      });
    }
    return apiBundlePromise;
  };

  app.use(async (req, res, next) => {
    if (!req.path.startsWith("/api/")) {
      return next();
    }
    try {
      const { router } = await ensureApiRoutes();
      return router(req, res, next);
    } catch (err) {
      return next(err);
    }
  });

  if (process.env.NODE_ENV !== "production") {
    let viteMiddleware: express.RequestHandler | null = null;
    let vitePromise: Promise<any> | null = null;

    const ensureVite = () => {
      if (!vitePromise) {
        vitePromise = import("vite")
          .then(({ createServer: createViteServer }) =>
            createViteServer({
              server: { middlewareMode: true, hmr: false, ws: false, watch: null },
              optimizeDeps: { holdUntilCrawlEnd: false, entries: ["index.html"] },
              appType: "spa",
            })
          )
          .then((vite) => {
            viteMiddleware = vite.middlewares;
            return vite;
          });
        vitePromise.catch((err) => {
          console.error("Vite middleware startup error:", err);
          vitePromise = null;
        });
      }
      return vitePromise;
    };

    // Begin Vite initialization immediately alongside Express setup so GET / responds fast
    void ensureVite();

    app.use(async (req, res, next) => {
      try {
        if (req.url === "/@vite/client" || req.url.startsWith("/@vite/client?")) {
          const vite = await ensureVite();
          const result = await vite.transformRequest("/@vite/client");
          if (result?.code) {
            const patched = result.code.replace(
              "transport.connect(createHMRHandler(handleMessage));",
              "/* HMR disabled: skip websocket connect */"
            );
            res.setHeader("Content-Type", "application/javascript; charset=utf-8");
            res.send(patched);
            return;
          }
        }
        if (viteMiddleware) {
          return viteMiddleware(req, res, next);
        }
        const vite = await ensureVite();
        return vite.middlewares(req, res, next);
      } catch (err) {
        return next(err);
      }
    });

    app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.log("Express API error:", err?.message || err);
      if (!res.headersSent) {
        res.status(500).json({ error: err?.message || "Internal server error" });
      }
    });

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
      // Defer background route compilation & external market warm-up until Vite finishes initializing
      // so cold dev server readiness checks never contend with 4000+ lines of server route compilation.
      // Incoming /api/* requests still initialize API routes immediately on demand.
      ensureVite()
        .then(() => {
          setTimeout(() => {
            ensureApiRoutes()
              .then(({ warmUpMarketCache }) => {
                setTimeout(warmUpMarketCache, 8000);
              })
              .catch(() => {});
          }, 4000);
        })
        .catch(() => {});
    });

    server.on("error", (err) => {
      console.error("HTTP server error:", err);
      process.exit(1);
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });

    app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.log("Express API error:", err?.message || err);
      if (!res.headersSent) {
        res.status(500).json({ error: err?.message || "Internal server error" });
      }
    });

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
      setImmediate(() => {
        ensureApiRoutes()
          .then(({ warmUpMarketCache }) => {
            setTimeout(warmUpMarketCache, 3500);
          })
          .catch(() => {});
      });
    });

    server.on("error", (err) => {
      console.error("HTTP server error:", err);
      process.exit(1);
    });
  }
}

startServer();
