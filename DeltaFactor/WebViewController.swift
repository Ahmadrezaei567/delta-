import UIKit
import WebKit
import SibcheStoreKit

class WebViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    var webView: WKWebView!

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .white
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(self, name: "delta")
        cfg.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")
        cfg.websiteDataStore = .default()
        if AppDelegate.sibcheReady {
            // window.DeltaBilling only exists when the Sibche key is built in; otherwise the page says «به‌زودی»
            let js = """
            (function(){ var H = window.webkit && window.webkit.messageHandlers; if (!H || !H.delta) return;
              var n = 0, cb = {};
              window.__deltaBillingCb = function(id, r){ var f = cb[id]; delete cb[id]; if (f) f(r); };
              function call(op, sku){ return new Promise(function(res){ var id = 'b' + (++n); cb[id] = res; H.delta.postMessage({t:'billing', op:op, sku:sku||'', id:id}); }); }
              window.DeltaBilling = { store: 'sibche', purchase: function(store, sku){ return call('purchase', sku); }, restore: function(){ return call('restore'); } };
            })();
            """
            cfg.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        webView = WKWebView(frame: .zero, configuration: cfg)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.scrollView.contentInsetAdjustmentBehavior = .automatic
        webView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(webView)
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        for edge in [UIRectEdge.left, UIRectEdge.right] {
            let g = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(edgeBack(_:)))
            g.edges = edge
            view.addGestureRecognizer(g)
        }
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
    }

    // JS bridge: file save, print, share
    func userContentController(_ uc: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let m = message.body as? [String: Any], let t = m["t"] as? String else { return }
        switch t {
        case "file":
            guard let b64 = m["data"] as? String, let data = Data(base64Encoded: b64) else { return }
            let name = (m["name"] as? String) ?? "file"
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
            try? data.write(to: url)
            present(activity([url]), animated: true)
        case "print":
            let pc = UIPrintInteractionController.shared
            let info = UIPrintInfo(dictionary: nil); info.outputType = .general; info.jobName = "دلتا فاکتور"
            pc.printInfo = info
            pc.printFormatter = webView.viewPrintFormatter()
            pc.present(animated: true)
        case "png":
            let html = (m["html"] as? String) ?? ""
            let w = CGFloat((m["w"] as? NSNumber)?.doubleValue ?? 794)
            let h = CGFloat((m["h"] as? NSNumber)?.doubleValue ?? 1123)
            renderPng(html: html, width: w, height: h, name: (m["name"] as? String) ?? "image.png")
        case "billing":
            let id = (m["id"] as? String) ?? ""
            let sku = (m["sku"] as? String) ?? ""
            if (m["op"] as? String) == "restore" { sibcheRestore(id: id) } else { sibchePurchase(id: id, sku: sku) }
        case "share":
            present(activity([(m["text"] as? String) ?? ""]), animated: true)
        default: break
        }
    }

    // ---- Sibche in-app purchase ----
    // products in the Sibche panel: code delta_pro_yearly (Y, subscription) and delta_pro_lifetime (L, non-consumable)
    static let skuPlan = ["delta_pro_yearly": "Y", "delta_pro_lifetime": "L"]

    func billingReply(_ id: String, _ obj: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: obj), let json = String(data: data, encoding: .utf8) else { return }
        let idJs = id.replacingOccurrences(of: "'", with: "")
        DispatchQueue.main.async { self.webView.evaluateJavaScript("window.__deltaBillingCb && window.__deltaBillingCb('\(idJs)', \(json))", completionHandler: nil) }
    }

    static func ymd(_ d: Date?) -> String? {
        guard let d = d else { return nil }
        let f = DateFormatter(); f.calendar = Calendar(identifier: .gregorian); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"
        return f.string(from: d)
    }

    func sibcheResult(_ p: SibchePurchasePackage, fallbackSku: String) -> [String: Any] {
        let code = p.package().code()
        let sku = WebViewController.skuPlan[code] != nil ? code : fallbackSku
        var r: [String: Any] = ["ok": true, "store": "sibche", "plan": WebViewController.skuPlan[sku] ?? "Y", "sku": sku]
        if let e = WebViewController.ymd(p.expireAt()) { r["exp"] = e }
        return r
    }

    // the panel's package may be addressed by its numeric id; find the one whose code is our sku
    func sibchePurchase(id: String, sku: String) {
        guard AppDelegate.sibcheReady, WebViewController.skuPlan[sku] != nil else { billingReply(id, ["ok": false]); return }
        SibcheStoreKit.fetch(inAppPurchasePackages: { ok, _, list in
            let pkg = (list as? [SibchePackage])?.first { $0.code() == sku || $0.packageId() == sku }
            let pid = pkg?.packageId() ?? sku
            DispatchQueue.main.async {
                SibcheStoreKit.purchasePackage(pid) { success, err, purchase in
                    if success, let p = purchase { self.billingReply(id, self.sibcheResult(p, fallbackSku: sku)); return }
                    // already bought: treat it as a restore of that package
                    if let e = err, e.errorCode.intValue == 1001 { self.sibcheRestore(id: id); return }
                    self.billingReply(id, ["ok": false, "msg": err?.message ?? ""])
                }
            }
        })
    }

    // active purchases for this Sibche account; lifetime wins over yearly
    func sibcheRestore(id: String) {
        guard AppDelegate.sibcheReady else { billingReply(id, ["ok": false]); return }
        SibcheStoreKit.fetchActive(inAppPurchasePackages: { ok, _, list in
            let items = (list as? [SibchePurchasePackage]) ?? []
            let mine = items.filter { WebViewController.skuPlan[$0.package().code()] != nil }
            let best = mine.first { $0.package().code() == "delta_pro_lifetime" } ?? mine.first
            if ok, let p = best { self.billingReply(id, self.sibcheResult(p, fallbackSku: p.package().code())) }
            else { self.billingReply(id, ["ok": false]) }
        })
    }

    @objc func edgeBack(_ g: UIScreenEdgePanGestureRecognizer) {
        if g.state == .ended { webView.evaluateJavaScript("window.__deltaBack && window.__deltaBack()", completionHandler: nil) }
    }

    // offscreen render of the page's HTML to a PNG, then the share sheet
    var pngView: WKWebView?
    var pngJob: (name: String, w: CGFloat, h: CGFloat)?
    func renderPng(html: String, width: CGFloat, height: CGFloat, name: String) {
        let v = WKWebView(frame: CGRect(x: -20000, y: 0, width: width, height: height), configuration: WKWebViewConfiguration())
        v.navigationDelegate = self
        v.isOpaque = true; v.backgroundColor = .white
        view.addSubview(v)
        pngView = v; pngJob = (name, width, height)
        let base = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www")?.deletingLastPathComponent()
        v.loadHTMLString(html, baseURL: base)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard webView === pngView, let job = pngJob else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            webView.evaluateJavaScript("Math.ceil(document.body.scrollHeight)") { r, _ in
                let fullH = max(job.h, CGFloat((r as? NSNumber)?.doubleValue ?? Double(job.h)))
                webView.frame.size.height = fullH
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
                    let cfg = WKSnapshotConfiguration()
                    cfg.rect = CGRect(x: 0, y: 0, width: job.w, height: fullH)
                    cfg.snapshotWidth = NSNumber(value: Double(job.w * 2 / UIScreen.main.scale))
                    webView.takeSnapshot(with: cfg) { img, _ in
                        webView.removeFromSuperview(); self.pngView = nil; self.pngJob = nil
                        guard let data = img?.pngData() else { return }
                        let url = FileManager.default.temporaryDirectory.appendingPathComponent(job.name)
                        try? data.write(to: url)
                        self.present(self.activity([url]), animated: true)
                    }
                }
            }
        }
    }

    func activity(_ items: [Any]) -> UIActivityViewController {
        let a = UIActivityViewController(activityItems: items, applicationActivities: nil)
        a.popoverPresentationController?.sourceView = view
        a.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        return a
    }

    // external links open in Safari
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let u = action.request.url, let sc = u.scheme?.lowercased() {
            let host = u.host?.lowercased() ?? ""
            let messenger = (sc == "http" || sc == "https") && ["wa.me", "api.whatsapp.com", "t.me"].contains(host)
            let external = ["tel", "mailto", "sms", "whatsapp", "tg"].contains(sc) || messenger || ((sc == "http" || sc == "https") && action.navigationType == .linkActivated)
            if external { UIApplication.shared.open(u); decisionHandler(.cancel); return }
        }
        decisionHandler(.allow)
    }

    // alert / confirm / prompt
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "باشه", style: .default) { _ in completionHandler() }); present(a, animated: true)
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "انصراف", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "تایید", style: .default) { _ in completionHandler(true) }); present(a, animated: true)
    }
    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let a = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        a.addTextField { $0.text = defaultText }
        a.addAction(UIAlertAction(title: "انصراف", style: .cancel) { _ in completionHandler(nil) })
        a.addAction(UIAlertAction(title: "تایید", style: .default) { _ in completionHandler(a.textFields?.first?.text) }); present(a, animated: true)
    }
}
