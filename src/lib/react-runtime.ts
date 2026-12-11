// This text runs INSIDE the preview iframe (never in the Mindrel page).
// It compiles the .jsx files with Babel, gives them a tiny `require`, and renders App.jsx.
// It is plain JavaScript in a string, so keep it free of backticks and "dollar-brace".
export const REACT_RUNTIME_SOURCE = `
(function () {
  var files = JSON.parse(document.getElementById("mindrel-files").textContent);
  var cache = {};

  // Shows an error on the page instead of a blank screen
  function showError(message) {
    var pre = document.createElement("pre");
    pre.style.cssText = "margin:0;padding:16px;white-space:pre-wrap;font:12px/1.5 ui-monospace,monospace;color:#b91c1c;background:#fef2f2;min-height:100vh";
    pre.textContent = String(message);
    document.body.innerHTML = "";
    document.body.appendChild(pre);
  }
  window.addEventListener("error", function (e) { showError(e.message); });
  window.addEventListener("unhandledrejection", function (e) { showError(e.reason); });

  // The only packages the agent can import in the browser
  var externals = {
    "react": window.React,
    "react-dom": window.ReactDOM,
    "react-dom/client": window.ReactDOM,
    "lucide-react": window.LucideReact
  };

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

  // "./card" imported from "components/list.jsx" -> "components/card.jsx"
  function resolve(from, spec) {
    var base = normalize((folderOf(from) + "/" + spec).split("/"));
    var tries = [base, base + ".jsx", base + ".js", base + "/index.jsx", base + "/index.js"];
    for (var i = 0; i < tries.length; i++) {
      if (files[tries[i]] !== undefined) return tries[i];
    }
    return null;
  }

  function load(path) {
    if (cache[path]) return cache[path].exports;
    var module = { exports: {} };
    cache[path] = module;

    var code = Babel.transform(files[path], {
      filename: path,
      presets: ["react"],
      plugins: ["transform-modules-commonjs"]
    }).code;

    function localRequire(spec) {
      if (spec.charAt(0) === ".") {
        var target = resolve(path, spec);
        if (!target) throw new Error("Cannot find " + spec + " (imported from " + path + ")");
        return load(target);
      }
      if (externals[spec]) return externals[spec];
      throw new Error(
        "The package " + spec + " is not available in the browser preview. " +
        "Only react, react-dom and lucide-react can be used. Ask for a Next.js app to use other packages."
      );
    }

    try {
      new Function("require", "module", "exports", code)(localRequire, module, module.exports);
    } catch (e) {
      delete cache[path]; // do not keep a half-loaded file
      throw e;
    }
    return module.exports;
  }

  try {
    if (files["App.jsx"] === undefined) throw new Error("There is no App.jsx yet.");
    var App = load("App.jsx").default;
    if (!App) throw new Error("App.jsx must export default a component.");

    var h = React.createElement;

    // Shows errors from inside components instead of a blank page
    class Boundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }
      static getDerivedStateFromError(error) {
        return { error: error };
      }
      render() {
        if (this.state.error) {
          return h("pre", {
            style: { margin: 0, padding: 16, whiteSpace: "pre-wrap", font: "12px/1.5 ui-monospace,monospace", color: "#b91c1c", background: "#fef2f2", minHeight: "100vh" }
          }, String(this.state.error));
        }
        return this.props.children;
      }
    }

    ReactDOM.createRoot(document.getElementById("root")).render(h(Boundary, null, h(App)));
  } catch (e) {
    showError(e && e.message ? e.message : e);
  }
})();
`;
