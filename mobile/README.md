# SAYR mobile map handoff

These are map test clients for the same hosted Next.js frontend. They need the updated web build reachable over the network. No navigation SDK, route server or GPS permission is needed for the handoff.

- The container adds SAYRNative/1 to its user agent. The button emits a user-activated sayr://maps link containing lat, lng and lang. No arbitrary intent, package name, site URL or script is accepted.
- Android uses a scoped geo intent query and Intent.createChooser. Android controls the labels, icons, ordering and selection UI. Apps without a geo handler do not appear. With no handler the user can open Google Maps on the web.
- iOS checks the four declared schemes and presents the available apps in a native action sheet. A web fallback is offered if no app is available.
- Android browsers use geo links with a separate web menu. The OS may open the default handler directly. Other browsers keep the web chooser and its saved preference. Native clients ask on each tap.

## Android test build on Windows

Use JDK 17, Android platform 35 and build tools 35.0.0. Set JAVA_HOME and ANDROID_HOME or pass the paths using -Jdk, -Platform and -Tools. In the repository root run:

    npm.cmd run build
    npm.cmd run start -- --hostname <Wi-Fi-IP> --port 3101
    ./mobile/android/build.ps1 -StartUrl "http://<Wi-Fi-IP>:3101/explore"

Run the last command in a second terminal. The script verifies the coordinate parser and signs build/mobile/SAYR-test.apk with a local test key. The LAN build has a separate package and permits HTTP only on the specified local IP. Use trusted Wi-Fi with test data only. Do not enter credentials on HTTP. Rebuild when the IP changes. HTTPS builds also use the test key and are not for store publication.

## iOS

Open ios/Sayr.xcodeproj in Xcode on macOS. Set the signing team and a unique bundle identifier. Point SayrURL in Info.plist to your HTTPS deployment of this frontend before running. The initial host is the project's Vercel preview. Test on a physical iPhone.

## Device checks

1. Open a destination from Explore. Tap its location. Verify only compatible installed apps are offered and cancel returns to the same screen.
2. Select a map and compare the destination against the catalog coordinates. Check an additional place after returning.
3. Test with no map handler, with multiple handlers and with location permission denied. No coordinates should be invented.
4. In a regular browser, verify the normal HTTPS links still work.

The wrappers are scoped to map testing. Native login, camera and file picker integration, push notifications, and store release signing are outside this build.
