import UIKit
import SibcheStoreKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    static let sibcheScheme = "deltafactor"
    // API key comes from the build setting SIBCHE_API_KEY (GitHub secret); empty = in-app purchase off
    static var sibcheKey: String {
        let k = (Bundle.main.object(forInfoDictionaryKey: "SibcheApiKey") as? String ?? "").trimmingCharacters(in: .whitespaces)
        return k.hasPrefix("$(") ? "" : k
    }
    static var sibcheReady = false

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        if !AppDelegate.sibcheKey.isEmpty {
            SibcheStoreKit.initWithApiKey(AppDelegate.sibcheKey, withScheme: AppDelegate.sibcheScheme)
            AppDelegate.sibcheReady = true
        }
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = WebViewController()
        window?.makeKeyAndVisible()
        return true
    }

    // Sibche returns here after payment / adding credit
    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        SibcheStoreKit.openUrl(url, options: options)
        return true
    }
}
