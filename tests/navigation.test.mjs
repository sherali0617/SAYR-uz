// Run with node --test tests/navigation.test.mjs (Node 22.18+).
import { registerHooks } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";

// Resolve the same local TypeScript aliases as Next, without a separate runner.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      return next(new URL("../src/" + specifier.slice(2) + ".ts", import.meta.url).href, context);
    }
    if (specifier.startsWith("./") && !specifier.endsWith(".ts")) {
      return next(specifier + ".ts", context);
    }
    return next(specifier, context);
  },
});
const { androidGeoLink, nativeMapLink, getExternalNavigationOptions: options } = await import("../src/services/location/NavigationService.ts");
const { validateCoordinates } = await import("../src/services/location/LocationService.ts");

test("Reject missing, invalid and placeholder coordinates", () => {
  for (const [lat,lng] of [[0,0],[91,69],[41,-181],[NaN,69],[41,Infinity],[null,69],[" ",69],[41,false]]) {
    assert.deepEqual(options(lat,lng), []);
  }
  assert.equal(validateCoordinates("41.4847","69.9369").valid, true);
});

test("Use destination only and correct coordinate order for every provider", () => {
  const links = new Map(options(41.4847,69.9369,true).map(o => [o.id,o]));
  const params = id => new URL(links.get(id).webUrl).searchParams;
  assert.equal(params("google").get("destination"), "41.4847,69.9369");
  assert.equal(params("google").get("api"), "1");
  assert.equal(params("google").has("origin"), false);
  assert.equal(params("apple").get("daddr"), "41.4847,69.9369");
  assert.equal(params("yandex").get("rtext"), "~41.4847,69.9369");
  assert.equal(params("osm").get("to"), "41.4847,69.9369");
  assert.equal(links.get("twogis").deepLinkUrl,"dgis://2gis.ru/routeSearch/rsType/car/to/69.9369,41.4847");
  assert.equal(new URL(links.get("twogis").webUrl).pathname, "/geo/69.9369,41.4847");
  assert.ok(options(41,69).every(o => o.id !== "apple" && o.webUrl.startsWith("https://")));
});

test("Native handoff carries only validated coordinates and locale", () => {
  assert.equal(nativeMapLink(41.4847,69.9369,"uz"), "sayr://maps?lat=41.4847&lng=69.9369&lang=uz");
  assert.equal(nativeMapLink(-12.12345678,0,"ru"), "sayr://maps?lat=-12.123457&lng=0&lang=ru");
  assert.equal(nativeMapLink(NaN,69,"en"), null);
  assert.equal(nativeMapLink(0,0,"uz"), null);
});

test("Android browser leaves geo handler selection to the phone", () => {
  assert.equal(androidGeoLink(41.4847, 69.9369), "geo:41.4847,69.9369?q=41.4847,69.9369");
  assert.equal(androidGeoLink(-33.865143, 151.2099), "geo:-33.865143,151.2099?q=-33.865143,151.2099");
  assert.equal(androidGeoLink(0, 0), null);
  assert.equal(androidGeoLink(91, 69), null);
});
