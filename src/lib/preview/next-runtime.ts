// This text runs INSIDE the quick-preview iframe for Next.js apps (never in the Mindrel page).
// It is NOT Next.js. It compiles the app's files in the browser (TypeScript and JSX), finds the page
// for the current address (app/**/page.tsx), wraps it in its layouts, and gives small stand-ins for
// next/link, next/image, next/navigation and next/font. Anything that needs a real server
// (async server components, API routes, other packages) shows a clear message instead.
// It is plain JavaScript in a string (String.raw keeps the backslashes), so keep it free of backticks.
export const NEXT_RUNTIME_SOURCE = String.raw`
(function () {
  var data = JSON.parse(document.getElementById("mindrel-files").textContent);
  var files = data.files;
  var cache = {};
  var h = React.createElement;
  var HINT =
    "\n\nThis is a quick preview with no server. If this part is a server feature " +
    "(async components, API routes, a database, other packages), use Run in sandbox.";

  // Shows an error on the page instead of a blank screen
  function showError(message) {
    var pre = document.createElement("pre");
    pre.style.cssText = "margin:0;padding:16px;white-space:pre-wrap;font:12px/1.5 ui-monospace,monospace;color:#b91c1c;background:#fef2f2;min-height:100vh";
    pre.textContent = String(message) + HINT;
    document.body.innerHTML = "";
    document.body.appendChild(pre);
  }
  window.addEventListener("error", function (e) { showError(e.message); });
  window.addEventListener("unhandledrejection", function (e) { showError(e.reason); });

  // There is no server here. Calls to this app's own API cannot work.
  var realFetch = window.fetch;
  window.fetch = function (input) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.charAt(0) === "/") {
      return Promise.reject(new Error("The quick preview has no server, so " + url + " cannot be called."));
    }
    return realFetch.apply(window, arguments);
  };

  // ---------- Navigation (the address lives in memory, not in the browser bar) ----------
  var currentPath = data.path || "/";
  var visited = [];
  var listeners = [];

  function navigate(to) {
    visited.push(currentPath);
    currentPath = to.split("#")[0] || "/";
    if (currentPath.charAt(0) !== "/") currentPath = "/" + currentPath;
    listeners.forEach(function (fn) { fn(); });
    window.scrollTo(0, 0);
  }
  function goBack() {
    if (!visited.length) return;
    currentPath = visited.pop();
    listeners.forEach(function (fn) { fn(); });
  }
  // Re-renders the component whenever the address changes
  function useRoute() {
    var state = React.useState(0);
    React.useEffect(function () {
      var fn = function () { state[1](function (n) { return n + 1; }); };
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (x) { return x !== fn; }); };
    }, []);
    return currentPath;
  }

  // Links: "/about" moves inside the preview, web addresses open in a new tab
  document.addEventListener("click", function (e) {
    var el = e.target;
    while (el && el.tagName !== "A") el = el.parentNode;
    if (!el || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var href = el.getAttribute("href");
    if (!href || href.charAt(0) === "#") return;
    if (href.charAt(0) === "/" && href.charAt(1) !== "/") {
      e.preventDefault();
      navigate(href);
    } else if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.indexOf("//") === 0) {
      e.preventDefault();
      window.open(href, "_blank");
    }
  });

  // ---------- Stand-ins for next/* ----------
  function without(props, names) {
    var out = {};
    for (var key in props) if (names.indexOf(key) < 0) out[key] = props[key];
    return out;
  }
  function Link(props) {
    var rest = without(props, ["href", "prefetch", "replace", "scroll", "shallow", "legacyBehavior", "passHref", "locale"]);
    rest.href = typeof props.href === "string" ? props.href : (props.href && props.href.pathname) || "#";
    return h("a", rest);
  }
  function Image(props) {
    var rest = without(props, ["src", "fill", "priority", "quality", "placeholder", "blurDataURL", "loader", "unoptimized", "sizes"]);
    rest.src = typeof props.src === "string" ? props.src : (props.src && props.src.src) || "";
    rest.alt = props.alt || "";
    if (props.fill) {
      rest.style = Object.assign({ position: "absolute", inset: 0, width: "100%", height: "100%" }, props.style);
    }
    return h("img", rest);
  }
  function dynamic(loader) {
    var Lazy = React.lazy(function () {
      return Promise.resolve(loader()).then(function (m) { return m && m.default ? m : { default: m }; });
    });
    return function (props) { return h(React.Suspense, { fallback: null }, h(Lazy, props)); };
  }
  var fonts = new Proxy({}, {
    get: function (target, name) {
      if (name === "__esModule") return false;
      return function () { return { className: "", variable: "", style: { fontFamily: "system-ui, sans-serif" } }; };
    }
  });
  var currentParams = {};
  var navigation = {
    useRouter: function () {
      return {
        push: navigate, replace: navigate, back: goBack, forward: function () {},
        refresh: function () {}, prefetch: function () {}
      };
    },
    usePathname: function () { return useRoute().split("?")[0]; },
    useSearchParams: function () { return new URLSearchParams(useRoute().split("?")[1] || ""); },
    useParams: function () { useRoute(); return currentParams; },
    notFound: function () { var e = new Error("NEXT_NOT_FOUND"); e.__notFound = true; throw e; },
    redirect: function (to) { var e = new Error("NEXT_REDIRECT"); e.__redirect = to; throw e; }
  };
  function nothing() { return null; }

  var externals = {
    "react": window.React,
    "react-dom": window.ReactDOM,
    "react-dom/client": window.ReactDOM,
    "lucide-react": window.LucideReact,
    "next": {},
    "next/link": { __esModule: true, default: Link },
    "next/image": { __esModule: true, default: Image },
    "next/dynamic": { __esModule: true, default: dynamic },
    "next/head": { __esModule: true, default: nothing },
    "next/script": { __esModule: true, default: nothing },
    "next/navigation": navigation,
    "next/font/google": fonts,
    "next/font/local": { __esModule: true, default: fonts.Inter }
  };

  // ---------- Finding and loading files ----------
  var exts = [".tsx", ".ts", ".jsx", ".js"];

  function normalize(parts) {
    var out = [];
    parts.forEach(function (part) {
      if (part === "" || part === ".") return;
      if (part === "..") out.pop();
      else out.push(part);
    });
    return out.join("/");
  }
  function folderOf(path) {
    var i = path.lastIndexOf("/");
    return i < 0 ? "" : path.slice(0, i);
  }
  function findFile(base) {
    var tries = [base];
    exts.forEach(function (e) { tries.push(base + e); });
    exts.forEach(function (e) { tries.push(base + "/index" + e); });
    for (var i = 0; i < tries.length; i++) {
      if (files[tries[i]] !== undefined) return tries[i];
    }
    return null;
  }
  function resolve(from, spec) {
    // "@/x" means the project root (that is what the starter's tsconfig says)
    var base = spec.indexOf("@/") === 0
      ? normalize(spec.slice(2).split("/"))
      : normalize((folderOf(from) + "/" + spec).split("/"));
    return findFile(base);
  }
  function compile(path, source) {
    var presets = ["react"];
    if (/\.(tsx|ts)$/.test(path)) presets.push(["typescript", { isTSX: /\.tsx$/.test(path), allExtensions: true }]);
    return Babel.transform(source, { filename: path, presets: presets, plugins: ["transform-modules-commonjs"] }).code;
  }

  function load(path) {
    if (cache[path]) return cache[path].exports;
    var module = { exports: {} };
    cache[path] = module;

    var source = files[path];
    // The root layout has <html> and <body>. Inside a page they become plain boxes.
    if (path.indexOf("app/layout.") === 0) {
      source = source.replace(/<html\b/g, "<div").replace(/<\/html>/g, "</div>")
                     .replace(/<body\b/g, "<div").replace(/<\/body>/g, "</div>");
    }

    function localRequire(spec) {
      if (spec.slice(-11) === ".module.css") {
        // CSS modules: class names stay as they are, the CSS itself is added to the page
        return new Proxy({}, { get: function (t, name) { return name === "__esModule" ? false : String(name); } });
      }
      if (spec.slice(-4) === ".css") return {};
      if (spec.charAt(0) === "." || spec.indexOf("@/") === 0) {
        var target = resolve(path, spec);
        if (!target) throw new Error("Cannot find " + spec + " (imported from " + path + ")");
        return load(target);
      }
      if (externals[spec]) return externals[spec];
      throw new Error("The package " + spec + " is not available in the quick preview.");
    }

    try {
      new Function("require", "module", "exports", compile(path, source))(localRequire, module, module.exports);
    } catch (e) {
      delete cache[path]; // do not keep a half-loaded file (React tries a failed render again)
      throw e;
    }
    return module.exports;
  }

  // ---------- Routes: app/**/page.tsx ----------
  var routes = [];
  Object.keys(files).forEach(function (path) {
    if (path.indexOf("app/") !== 0) return;
    for (var i = 0; i < exts.length; i++) {
      var tail = "page" + exts[i];
      if (path === "app/" + tail || (path.length > tail.length + 5 && path.slice(-(tail.length + 1)) === "/" + tail)) {
        var inner = path.slice(4, path.length - tail.length);          // "" or "blog/[id]/"
        var dir = inner ? inner.slice(0, -1).split("/") : [];
        var segments = dir.filter(function (s) { return !(s.charAt(0) === "(" && s.slice(-1) === ")"); });
        routes.push({ file: path, dir: dir, segments: segments });
        return;
      }
    }
  });

  // Finds the page for an address. Fixed words win over [dynamic] parts.
  function matchRoute(pathname) {
    var parts = pathname.split("/").filter(Boolean);
    var best = null;
    var bestScore = -1;
    routes.forEach(function (route) {
      var params = {};
      var score = 0;
      var ok = true;
      var i = 0;
      for (var k = 0; k < route.segments.length; k++) {
        var seg = route.segments[k];
        if (seg.indexOf("[[...") === 0 || seg.indexOf("[...") === 0) {
          var rest = seg.split("[").join("").split("]").join("").split(".").join("");
          params[rest] = parts.slice(i);
          if (seg.indexOf("[[...") !== 0 && params[rest].length === 0) ok = false;
          i = parts.length;
          continue;
        }
        if (seg.charAt(0) === "[") {
          if (i >= parts.length) { ok = false; break; }
          params[seg.slice(1, -1)] = decodeURIComponent(parts[i]);
          i++;
          score += 1;
          continue;
        }
        if (parts[i] !== seg) { ok = false; break; }
        i++;
        score += 3;
      }
      if (ok && i === parts.length && score > bestScore) { best = { route: route, params: params }; bestScore = score; }
    });
    return best;
  }

  // layout.tsx files from app/ down to the page's folder
  function layoutsFor(route) {
    var found = [];
    for (var depth = 0; depth <= route.dir.length; depth++) {
      var base = "app/" + route.dir.slice(0, depth).join("/");
      if (depth > 0) base += "/";
      for (var i = 0; i < exts.length; i++) {
        if (files[base + "layout" + exts[i]] !== undefined) { found.push(base + "layout" + exts[i]); break; }
      }
    }
    return found;
  }

  function mustBeSync(component, where) {
    if (component && component.constructor && component.constructor.name === "AsyncFunction") {
      throw new Error(where + " is an async server component. The quick preview cannot run those.");
    }
  }

  function NotFound() {
    for (var i = 0; i < exts.length; i++) {
      if (files["app/not-found" + exts[i]] !== undefined) return h(load("app/not-found" + exts[i]).default);
    }
    return h("div", { style: { padding: 32, textAlign: "center", fontFamily: "system-ui,sans-serif" } }, "404 | This page could not be found.");
  }

  function Router() {
    var path = useRoute();
    var match = matchRoute(path.split("?")[0]);
    if (!match) return h(NotFound);
    currentParams = match.params;

    var Page = load(match.route.file).default;
    if (!Page) throw new Error(match.route.file + " must export default a page component.");
    mustBeSync(Page, match.route.file);

    var tree = h(Page, { params: match.params, searchParams: {} });
    var layouts = layoutsFor(match.route);
    for (var i = layouts.length - 1; i >= 0; i--) {
      var Layout = load(layouts[i]).default;
      if (!Layout) continue;
      mustBeSync(Layout, layouts[i]);
      tree = h(Layout, { params: match.params }, tree);
    }
    return tree;
  }

  // Shows errors from inside components, 404s and redirects
  class Boundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
      return { error: error };
    }
    componentDidCatch(error) {
      if (error && error.__redirect) navigate(error.__redirect);
    }
    render() {
      var error = this.state.error;
      if (error && error.__notFound) return h(NotFound);
      if (error && error.__redirect) return null;
      if (error) {
        return h("pre", {
          style: { margin: 0, padding: 16, whiteSpace: "pre-wrap", font: "12px/1.5 ui-monospace,monospace", color: "#b91c1c", background: "#fef2f2", minHeight: "100vh" }
        }, String(error && error.message ? error.message : error) + HINT);
      }
      return this.props.children;
    }
  }

  function Root() {
    var path = useRoute();
    return h(Boundary, { key: path }, h(Router));
  }

  try {
    if (!routes.length) throw new Error("There is no app/page.tsx yet.");
    if (!matchRoute((currentPath || "/").split("?")[0])) currentPath = routes.length ? "/" + routes[0].segments.join("/") : "/";
    ReactDOM.createRoot(document.getElementById("root")).render(h(Root));
  } catch (e) {
    showError(e && e.message ? e.message : e);
  }
})();
`;
