"""Compile local navigation for the public portfolio without a search service."""
from pathlib import Path
import re


def on_nav(nav, *, config, files):
    destinations = []
    for page in nav.pages:
        src = page.file.src_uri
        title = page.title
        if title in ("Overview", "Home"):
            text = Path(config.docs_dir, src).read_text(encoding="utf-8")
            heading = re.search(r"^# +(.+)$", text, re.MULTILINE)
            if heading:
                title = re.sub(r"^[^\w]+", "", heading.group(1))
        destinations.append((title, page.url or "."))
    config.extra["portfolio_links"] = destinations
    return nav


def on_page_markdown(markdown, *, page, **kwargs):
    # Use a consistent text heading for topic pages and directory cards.
    if page.file.src_uri.endswith("/index.md") or page.file.src_uri == "knowledge.md":
        return re.sub(r"^(#{1,3} )[^\w\s]+ ", r"\1", markdown, flags=re.MULTILINE)
    return markdown
