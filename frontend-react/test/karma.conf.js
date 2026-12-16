import { readFileSync } from "node:fs";
import { relative, resolve, sep } from "node:path";
import { createInstrumenter } from "istanbul-lib-instrument";
const cobertura = {
  name: "cobertura",
  setup(build) {
    build.onLoad({ filter: /\.jsx?$/ }, ({ path }) => {
      if (!path.startsWith(resolve("src") + sep)) return;
      const nombre = relative(process.cwd(), path);
      const instrumenter = createInstrumenter({
        esModules: true,
        parserPlugins: ["jsx"],
        compact: false,
      });
      return {
        contents: instrumenter.instrumentSync(
          readFileSync(path, "utf8"),
          nombre,
        ),
        loader: "jsx",
      };
    });
  },
};
export default function (config) {
  config.set({
    basePath: "..",
    frameworks: ["jasmine"],
    files: ["test/**/*.spec.js"],
    preprocessors: { "test/**/*.spec.js": ["esbuild"] },
    esbuild: {
      bundle: true,
      singleBundle: false,
      format: "iife",
      platform: "browser",
      jsx: "automatic",
      plugins: [cobertura],
    },
    browsers: ["jsdom"],
    reporters: ["progress", "coverage"],
    coverageReporter: {
      dir: "coverage",
      reporters: [
        { type: "html", subdir: "html" },
        { type: "json-summary", subdir: "." },
        { type: "text-summary" },
      ],
    },
    singleRun: true,
    plugins: [
      "karma-jasmine",
      "karma-esbuild",
      "karma-jsdom-launcher",
      "karma-coverage",
    ],
  });
}
