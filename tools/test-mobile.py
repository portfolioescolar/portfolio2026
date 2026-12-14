"""Local Chromium mobile/desktop integration checks; run after starting static HTTP server."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get("PORTFOLIO_TEST_URL", "http://127.0.0.1:8000").rstrip("/")
PAGES = ("index.html", "adm.html", "ds.html", "portfolio.html")
def check(condition, label):
    if not condition:
        raise AssertionError(label)
    print("OK:", label)

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in ((320, 568), (390, 844), (768, 1024), (844, 390), (1440, 900)):
        ctx = browser.new_context(viewport={"width":width,"height":height}, has_touch=width<941)
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        for name in PAGES:
            page.goto(BASE + "/" + name, wait_until="load")
            if name == "index.html":
                award = page.locator("#award-dialog")
                check(award.evaluate("(d) => d.open"), f"{width}x{height}: automatic recognition")
                award.locator("[data-close-award]").first.click()
                for i in range(2):
                    page.locator("[data-open-award]").click()
                    check(award.evaluate("(d) => d.open"), f"{width}x{height}: recognition reopen {i+1}")
                    page.keyboard.press("Escape")
                    check(not award.evaluate("(d) => d.open"), "Escape closes recognition")
                page.locator("[data-open-courses]").click()
                check(page.locator("#courses-dialog").evaluate("(d) => d.open"), "Courses dialog")
                page.locator("#courses-dialog [data-close-courses]").first.click()
            check(page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"{name}: no horizontal overflow at {width}")
            menu = page.locator(".mobile-menu-toggle")
            nav = page.locator("#site-nav")
            if width <= 940:
                check(menu.is_visible() and not nav.is_visible(), f"{name}: collapsed navigation")
                menu.click()
                check(nav.is_visible() and menu.get_attribute("aria-expanded")=="true", "Open menu")
                page.locator(".visits-menu summary").click()
                check(page.locator(".visits-menu .menu-panel").is_visible(), "Visits submenu")
                page.keyboard.press("Escape")
                check(not nav.is_visible(), "Escape closes mobile navigation")
            else:
                check(nav.is_visible() and not menu.is_visible(), "Desktop navigation")
            page.locator(".site-theme-toggle").click()
            theme = page.locator("html").get_attribute("data-theme")
            check(theme in ("light","dark"), "Theme switch")
            page.locator(".site-theme-toggle").click()
            if name in ("adm.html","ds.html"):
                page.locator(".course-photo-grid img").first.click()
                lightbox = page.locator(".photo-lightbox")
                check(lightbox.is_visible(), "Photo opens")
                page.locator("[data-photo-next]").click()
                check(page.locator("[data-photo-counter]").inner_text().startswith("2 /"), "Next photo")
                page.locator("[data-photo-close]").click()
                check(not lightbox.is_visible(), "Photo closes")
            if name == "portfolio.html":
                page.locator("#fiap").click()
                check(page.locator("#gallery-title").inner_text()=="FIAP Open Day", "FIAP gallery title")
                page.locator("#gallery-grid img").first.click()
                check(page.locator(".photo-lightbox").is_visible(), "Visit photo opens")
                page.locator("[data-photo-close]").click()
                page.locator(".gallery-close").click()
        check(not errors, f"No JavaScript errors: {width}x{height}: {errors}")
        ctx.close()
    browser.close()
