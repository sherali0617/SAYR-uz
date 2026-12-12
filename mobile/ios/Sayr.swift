import UIKit
import WebKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let window = UIWindow(frame: UIScreen.main.bounds)
        window.rootViewController = SayrController()
        window.makeKeyAndVisible()
        self.window = window
        return true
    }
}

final class SayrController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private let home = URL(string: Bundle.main.object(forInfoDictionaryKey: "SayrURL") as! String)!
    private let web = WKWebView()

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        web.configuration.preferences.javaScriptCanOpenWindowsAutomatically = false
        web.customUserAgent = nil
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = true
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: safe.topAnchor),
            web.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: safe.trailingAnchor)
        ])
        web.evaluateJavaScript("navigator.userAgent") { [weak self] value, _ in
            guard let self else { return }
            self.web.customUserAgent = (value as? String ?? "iPhone") + " SAYRNative/1"
            self.web.load(URLRequest(url: self.home))
        }
    }

    private func trusted(_ url: URL?) -> Bool {
        url?.scheme == "https" && url?.host == home.host && url?.port == home.port
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if action.targetFrame?.isMainFrame == false {
            decisionHandler(url.scheme == "sayr" ? .cancel : .allow)
            return
        }
        if trusted(url) {
            if action.targetFrame == nil {
                decisionHandler(.cancel)
                webView.load(action.request)
            } else { decisionHandler(.allow) }
            return
        }
        decisionHandler(.cancel)
        guard action.sourceFrame.isMainFrame, action.navigationType == .linkActivated,
              trusted(webView.url) else { return }
        if url.scheme == "sayr", url.host == "maps" {
            choose(url)
        } else if ["https", "tel", "mailto"].contains(url.scheme ?? "") {
            UIApplication.shared.open(url)
        }
    }

    private func choose(_ url: URL) {
        let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
        func value(_ name: String) -> String { items.first { $0.name == name }?.value ?? "" }
        guard let lat = Double(value("lat")), let lng = Double(value("lng")),
              abs(lat) <= 90, abs(lng) <= 180, abs(lat) >= 0.0001 || abs(lng) >= 0.0001 else { return }
        let point = "\(lat),\(lng)"
        let candidates = [
            ("Apple Maps", "maps://?daddr=\(point)&dirflg=d"),
            ("Google Maps", "comgooglemaps://?daddr=\(point)&directionsmode=driving"),
            ("Yandex Maps", "yandexmaps://maps.yandex.ru/?rtext=~\(point)&rtt=auto"),
            ("2GIS", "dgis://2gis.ru/routeSearch/rsType/car/to/\(lng),\(lat)")
        ]
        let ru = value("lang") == "ru", en = value("lang") == "en"
        let title = ru ? "Открыть в…" : en ? "Open in…" : "Ochish…"
        let cancel = ru ? "Отмена" : en ? "Cancel" : "Bekor qilish"
        let sheet = UIAlertController(title: title, message: nil, preferredStyle: .actionSheet)
        let app = UIApplication.shared
        guard let fallback = URL(string: "https://www.google.com/maps/dir/?api=1&destination=\(point)") else { return }
        for (name, raw) in candidates {
            guard let target = URL(string: raw), app.canOpenURL(target) else { continue }
            sheet.addAction(UIAlertAction(title: name, style: .default) { _ in
                app.open(target, options: [:]) { ok in
                    if !ok { app.open(fallback) }
                }
            })
        }
        if sheet.actions.isEmpty {
            sheet.addAction(UIAlertAction(title: "Google Maps Web", style: .default) { _ in app.open(fallback) })
        }
        sheet.addAction(UIAlertAction(title: cancel, style: .cancel))
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        present(sheet, animated: true)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        guard (error as NSError).code != NSURLErrorCancelled, presentedViewController == nil else { return }
        let alert = UIAlertController(title: "SAYR", message: error.localizedDescription, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Qayta urinish", style: .default) { [weak self] _ in
            guard let self else { return }
            self.web.load(URLRequest(url: self.home))
        })
        present(alert, animated: true)
    }
}
