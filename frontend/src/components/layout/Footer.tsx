import Link from "next/link";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="font-bold text-xl text-brand-600">Print3D</Link>
            <p className="mt-2 text-sm text-gray-500">{t("tagline")}</p>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">{t("services")}</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/gallery" className="hover:text-brand-600">{t("modelGallery")}</Link></li>
              <li><Link href="/upload" className="hover:text-brand-600">{t("uploadModel")}</Link></li>
              <li><Link href="/gallery" className="hover:text-brand-600">{t("materials")}</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">{t("account")}</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/login" className="hover:text-brand-600">{t("login")}</Link></li>
              <li><Link href="/register" className="hover:text-brand-600">{t("signUp")}</Link></li>
              <li><Link href="/dashboard" className="hover:text-brand-600">{t("dashboard")}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">{t("support")}</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><span className="hover:text-brand-600">{t("contactUs")}</span></li>
              <li><span className="hover:text-brand-600">{t("faq")}</span></li>
              <li><span className="hover:text-brand-600">{t("shippingInfo")}</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-400">
          {t("copyright", { year })}
        </div>
      </div>
    </footer>
  );
}
