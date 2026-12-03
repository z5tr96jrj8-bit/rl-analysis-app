import { defineConfig } from "vite";
import { readdirSync, readFileSync } from "node:fs";

/* Le code historique partage un même espace de variables : on assemble les
   fichiers de src/js/parts dans l'ordre, dans une seule fonction fermée. */
function assembleParts() {
  const id = "virtual:app-parts";
  return {
    name: "assemble-parts",
    resolveId: (s) => (s === id ? "\0" + id : null),
    load(s) {
      if (s !== "\0" + id) return null;
      const dir = new URL("./src/js/parts/", import.meta.url);
      const files = readdirSync(dir).filter((f) => f.endsWith(".js")).sort();
      files.forEach((f) => this.addWatchFile(new URL(f, dir).pathname));
      return "(function () {\n" + files.map((f) => readFileSync(new URL(f, dir), "utf8")).join("\n") + "\n})();";
    },
  };
}
const body = () => ({
  name: "inject-body",
  transformIndexHtml: (html) => html.replace("<!--BODY-->", readFileSync("src/body.html", "utf8")),
});
export default defineConfig({ base: "./", plugins: [assembleParts(), body()], build: { target: "es2022", cssCodeSplit: false } });
