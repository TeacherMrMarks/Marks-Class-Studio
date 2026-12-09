import pkg from "../../package.json" with { type: "json" };
export const APP_VERSION = "V" + pkg.version.split(".")[0];
