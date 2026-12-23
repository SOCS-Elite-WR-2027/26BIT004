"""Automated verification suite for Connecta – Local Community."""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
INDEX_HTML = (ROOT / "index.html").read_text(encoding="utf-8")
STYLES_CSS = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
STORAGE_JS = (ROOT / "js" / "storage.js").read_text(encoding="utf-8")
APP_JS = (ROOT / "js" / "app.js").read_text(encoding="utf-8")


class IdCollector(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.ids: list[str] = []
        self.scripts: list[str] = []
        self.links: list[str] = []
        self.has_csp = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = dict(attrs)
        if "id" in attr_map and attr_map["id"]:
            self.ids.append(attr_map["id"])
        if tag == "script" and attr_map.get("src"):
            self.scripts.append(attr_map["src"])
        if tag == "link" and attr_map.get("href"):
            self.links.append(attr_map["href"])
        if tag == "meta" and (attr_map.get("http-equiv") or "").lower() == "content-security-policy":
            self.has_csp = True


def check_balanced_braces(label: str, text: str) -> None:
    # Strip single/double-line comments roughly
    cleaned = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    cleaned = re.sub(r"//.*", "", cleaned)
    depth = cleaned.count("{") - cleaned.count("}")
    assert depth == 0, f"{label}: unbalanced curly braces (diff={depth})"


def run() -> int:
    parser = IdCollector()
    parser.feed(INDEX_HTML)

    # 1. Duplicate HTML IDs
    seen = set()
    dups = set()
    for element_id in parser.ids:
        if element_id in seen:
            dups.add(element_id)
        seen.add(element_id)
    assert not dups, f"Duplicate HTML IDs found: {sorted(dups)}"
    print(f"[PASS] Unique HTML IDs ({len(seen)} IDs)")

    # 2. Required local assets exist
    for rel in parser.scripts + parser.links:
        target = ROOT / rel
        assert target.exists(), f"Missing asset referenced by index.html: {rel}"
    assert (ROOT / "assets" / "icon.svg").exists(), "Missing assets/icon.svg"
    print("[PASS] All linked CSS, JS, and icon assets exist")

    # 3. Every getElementById() referenced in app.js exists in index.html
    js_ids = sorted(set(re.findall(r'getElementById\("([^"]+)"\)', APP_JS)))
    missing_ids = [i for i in js_ids if i not in seen]
    assert not missing_ids, f"IDs referenced in app.js missing from index.html: {missing_ids}"
    print(f"[PASS] All {len(js_ids)} DOM IDs referenced in app.js exist in index.html")

    # 4. Syntax / brace balance checks
    check_balanced_braces("css/styles.css", STYLES_CSS)
    check_balanced_braces("js/storage.js", STORAGE_JS)
    check_balanced_braces("js/app.js", APP_JS)
    print("[PASS] Balanced braces across CSS and JS files")

    # 5. Core feature markers
    for fn in [
        "loadMembers",
        "saveMembers",
        "addMember",
        "getMemberById",
        "updateMember",
        "deleteMember",
        "findDuplicateMember",
        "exportMembersJson",
        "importMembersJson",
        "getStorageInfo",
    ]:
        assert fn in STORAGE_JS, f"Missing storage function: {fn}"
    print("[PASS] All CRUD, duplicate-check, and backup functions present in js/storage.js")

    for fn in [
        "validateMemberInput",
        "renderDirectory",
        "renderDashboard",
        "renderSummary",
        "openEditModal",
        "openDeleteModal",
        "bindSearch",
        "bindBackupControls",
        "maskPhone",
        "maskEmail",
        "escapeHtml",
    ]:
        assert fn in APP_JS, f"Missing app function: {fn}"
    print("[PASS] All UI, CRUD, search, summary, validation, and privacy functions present in js/app.js")

    # 6. Security checks
    assert parser.has_csp, "Missing Content-Security-Policy meta tag in index.html"
    assert not re.search(r"\son(click|submit|change|input)\s*=", INDEX_HTML, re.I), "Inline event handler found in HTML"
    print("[PASS] CSP meta tag present and no inline HTML event handlers")

    # 7. Responsive rules
    for bp in ["1024px", "768px", "640px", "420px"]:
        assert bp in STYLES_CSS, f"Missing responsive breakpoint {bp}"
    print("[PASS] All responsive breakpoints present in css/styles.css")

    print("\nALL CONNECTA VERIFICATION CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(run())
