// Lets the tests import the app's TypeScript modules with Node's built-in type stripping:
// the source uses extensionless relative imports ("./tax"), so retry them with ".ts".
import { register } from "node:module";

register(
  "data:text/javascript," +
    encodeURIComponent(`
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (err) {
    const relative = specifier.startsWith("./") || specifier.startsWith("../");
    if (err && err.code === "ERR_MODULE_NOT_FOUND" && relative && !/\\.[cm]?[jt]s$/.test(specifier)) {
      return next(specifier + ".ts", context);
    }
    throw err;
  }
}
`)
);
