"""Build a static lab directory from the same headings as the guide."""
import re
from pathlib import Path
from markdown.extensions.toc import slugify


def on_page_markdown(markdown, *, page, config, **kwargs):
    if page.file.src_uri != "labs/dashboard.md":
        return markdown
    guide = Path(config.docs_dir, "labs/guided-labs.md").read_text(encoding="utf-8")
    rows = []
    for line in guide.splitlines():
        if line.startswith("## "):
            section = line[3:].removesuffix(" labs")
        if re.match(r"^### Lab [0-9]+: ", line):
            title = line[4:]
            anchor = slugify(title, "-")
            rows.append(f"- [{title}](guided-labs.md#{anchor}) · {section}")
    if not rows:
        raise ValueError("No lab headings found in guided-labs.md")
    return markdown.replace("<!-- directory -->", "\n".join(rows))
