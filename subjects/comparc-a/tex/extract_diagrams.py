#!/usr/bin/env python3
"""Extract every \\begin{diagram}{id}{caption} ... \\end{diagram} from tex/parts/part*.tex,
compile each tikzpicture onto its own tightly cropped page, and convert to SVG.

Output: <out>/<id>.svg and <out>/index.json (default out: ../web-content/diagrams)

Usage: python3 -I tex/extract_diagrams.py [options] [part1 part2 ...]
  --prefixes p1-,p2-   diagram ids must start with one of these (default: from diagrams.json)
  --build DIR          pdflatex work folder (default: from diagrams.json, else /tmp/notes-diagrams)
  --out DIR            SVG folder (default: from diagrams.json, else ../web-content/diagrams)
  --tex FILE           read this .tex instead of parts/<part>.tex (exactly one part name);
                       promote.ts snapshot uses it with --out <packet>/diagrams to render a
                       candidate with its own drawings, never touching the project's SVGs

Per part, safe to run for different parts at the same time:
  1. every diagram of the part compiles in one pdflatex run in the part's own
     work files (<build>/<part>-figs.*); a failure changes nothing;
  2. the SVGs are converted into a staging folder (<build>/<part>-svg) and only
     then moved into <out>;
  3. under the lock <out>/.index.lock (a directory; promote.ts takes the same
     lock) the index is read again, the part's entries are replaced, ids that
     the part no longer draws are removed together with their SVGs (only ids
     whose index entry names this part: another part's ids are never touched),
     and the index is written to a temporary file and renamed into place.
Public ids are never renamed (WRITER_BRIEF_TEMPLATE.md); a renamed unpublished
pilot id simply disappears from the index and its old SVG is deleted.

diagrams.json (beside this script, written by the project scaffold):
  {"prefixes": ["p1-", "p2-"], "build": "/tmp/chem1notes-diagrams", "out": "../web-content/diagrams"}
Relative "out" and "build" paths resolve against this folder. Each part file's
diagrams must use that part's own prefix when "partPrefixes" maps it
({"part1": "p1-"}); otherwise any listed prefix is accepted.
"""
import json, os, re, shutil, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
DIAG_RE = re.compile(r"\\begin\{diagram\}\{([^}]*)\}\{(.*?)\}\s*\n(.*?)\\end\{diagram\}", re.S)


def settings(argv):
    cfg_path = os.path.join(HERE, "diagrams.json")
    cfg = json.load(open(cfg_path, encoding="utf-8")) if os.path.exists(cfg_path) else {}
    parts, opts = [], {}
    it = iter(argv)
    for a in it:
        if a in ("--prefixes", "--build", "--out", "--tex"):
            v = next(it, None)
            if v is None:
                sys.exit(f"{a} needs a value")
            opts[a[2:]] = v
        elif a.startswith("--"):
            sys.exit(f"unknown option {a}")
        else:
            parts.append(a)
    prefixes = opts.get("prefixes")
    prefixes = tuple(p for p in prefixes.split(",") if p) if prefixes else tuple(cfg.get("prefixes", ()))
    at = lambda p: p if os.path.isabs(p) else os.path.normpath(os.path.join(HERE, p))
    build = at(opts.get("build") or cfg.get("build") or "/tmp/notes-diagrams")
    out = at(opts.get("out") or cfg.get("out") or os.path.join("..", "web-content", "diagrams"))
    tex = os.path.abspath(opts["tex"]) if opts.get("tex") else None
    if tex and len(parts) != 1:
        sys.exit("--tex needs exactly one part name (the part the file is a version of)")
    return parts, prefixes, cfg.get("partPrefixes", {}), build, out, tex


# A whole-line TeX comment (first non-blank character "%") is dropped with its
# line end, exactly as TeX reads it, so a commented-out example diagram (the
# scaffold stub has one) is never extracted. Comments after code on a line are
# left alone: they cannot hide a diagram and stripping them could join lines.
COMMENT_LINE_RE = re.compile(r"^[ \t]*%.*(?:\n|$)", re.M)


def extract(part, tex=None):
    src = open(tex or os.path.join(HERE, "parts", part + ".tex"), encoding="utf-8").read()
    src = COMMENT_LINE_RE.sub("", src)
    return [(m.group(1).strip(), m.group(2).strip(), m.group(3)) for m in DIAG_RE.finditer(src)]


LOCK_NAME = ".index.lock"
STALE_SECONDS = 300


class IndexLock:
    """<out>/.index.lock as a directory: os.mkdir is atomic, and promote.ts uses the same lock."""

    def __init__(self, out_dir, timeout=60):
        self.path, self.timeout = os.path.join(out_dir, LOCK_NAME), timeout

    def __enter__(self):
        t0 = time.time()
        while True:
            try:
                os.mkdir(self.path)
                return self
            except FileExistsError:
                try:
                    if time.time() - os.stat(self.path).st_mtime > STALE_SECONDS:
                        shutil.rmtree(self.path, ignore_errors=True)
                except FileNotFoundError:
                    pass
                if time.time() - t0 > self.timeout:
                    sys.exit(f"{self.path} is held by another run for over {self.timeout} s; if no extraction or promotion is running, delete it")
                time.sleep(0.1)

    def __exit__(self, *exc):
        shutil.rmtree(self.path, ignore_errors=True)


def read_index(path):
    return json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}


def write_index(path, index):
    tmp = os.path.join(os.path.dirname(path), f".{os.path.basename(path)}.{os.getpid()}.tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(index, f, indent=1, ensure_ascii=False)
    os.replace(tmp, path)


def update_part(out_svg, index_path, part, staged):
    """Under the lock: move the staged SVGs in, replace the part's index entries, prune ids the part dropped."""
    with IndexLock(out_svg):
        index = read_index(index_path)
        pruned = []
        for did, e in list(index.items()):
            if e.get("part") == part and did not in staged:
                f = os.path.join(out_svg, e.get("file") or did + ".svg")
                if os.path.exists(f):
                    os.remove(f)
                del index[did]
                pruned.append(did)
        for did, (cap, svg_tmp) in staged.items():
            other = index.get(did, {}).get("part")
            if other and other != part:
                print(f"{part}: note, diagram id {did} was listed under {other}; it is now {part}'s")
            os.replace(svg_tmp, os.path.join(out_svg, did + ".svg"))
            index[did] = {"part": part, "caption": cap, "file": did + ".svg"}
        write_index(index_path, index)
    return pruned


def main():
    parts, prefixes, part_prefixes, build, out_svg, tex = settings(sys.argv[1:])
    parts = parts or sorted((f[:-4] for f in os.listdir(os.path.join(HERE, "parts"))
                             if re.fullmatch(r"part\d+\.tex", f)), key=lambda p: int(p[4:]))
    if not build.startswith("/tmp/"):
        sys.exit(f"build folder {build} must be under /tmp (OneDrive and other synced folders stall pdflatex)")
    os.makedirs(out_svg, exist_ok=True)
    os.makedirs(build, exist_ok=True)
    index_path = os.path.join(out_svg, "index.json")
    for part in parts:
        diags = extract(part, tex)
        own = part_prefixes.get(part)
        allowed = (own,) if own else prefixes
        bad = [d for d, _, _ in diags if allowed and not d.startswith(allowed)]
        if bad:
            print(f"{part}: FAILED, diagram ids without the prefix {' or '.join(allowed)}: {', '.join(bad)}")
            sys.exit(1)
        dup = sorted({d for d, _, _ in diags if [x for x, _, _ in diags].count(d) > 1})
        if dup:
            print(f"{part}: FAILED, diagram ids used twice: {', '.join(dup)}")
            sys.exit(1)
        staged = {}
        if diags:
            body = []
            for did, cap, tikz in diags:
                body.append("\\setbox0=\\hbox{\\kern6pt%\n" + tikz.strip() + "%\n\\kern6pt}%\n"
                            "\\pdfpagewidth=\\wd0 \\pdfpageheight=\\dimexpr\\ht0+\\dp0+12pt\\relax\n"
                            "\\shipout\\vbox{\\kern6pt\\box0\\kern6pt}\n")
            doc = ("\\documentclass[11pt]{article}\n\\input{preamble}\n"
                   "\\pdfhorigin=0pt \\pdfvorigin=0pt \\hoffset=0pt \\voffset=0pt\n"
                   "\\begin{document}\n" + "".join(body) + "\\end{document}\n")
            texf = os.path.join(build, part + "-figs.tex")
            open(texf, "w", encoding="utf-8").write(doc)
            env = dict(os.environ, TEXINPUTS=HERE + "//:")
            r = subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error",
                                "-output-directory", build, texf], env=env,
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            if r.returncode != 0:
                print(f"{part}: FAILED\n" + "\n".join(l for l in r.stdout.splitlines() if l.startswith("!"))[:2000])
                sys.exit(1)
            pdf = os.path.join(build, part + "-figs.pdf")
            stage = os.path.join(build, part + "-svg")
            shutil.rmtree(stage, ignore_errors=True)
            os.makedirs(stage)
            for i, (did, cap, _) in enumerate(diags, start=1):
                svg = os.path.join(stage, did + ".svg")
                subprocess.run(["pdftocairo", "-svg", "-f", str(i), "-l", str(i), pdf, svg], check=True)
                staged[did] = (cap, svg)
            # the staging folder sits in <build>, which may be another file system than <out>
            if os.stat(stage).st_dev != os.stat(out_svg).st_dev:
                local = os.path.join(out_svg, f".stage-{part}-{os.getpid()}")
                shutil.rmtree(local, ignore_errors=True)
                shutil.copytree(stage, local)
                staged = {d: (c, os.path.join(local, os.path.basename(p))) for d, (c, p) in staged.items()}
                stage_to_clear = local
            else:
                stage_to_clear = stage
        else:
            stage_to_clear = None
        pruned = update_part(out_svg, index_path, part, staged)
        if stage_to_clear:
            shutil.rmtree(stage_to_clear, ignore_errors=True)
        gone = f"; removed {len(pruned)} dropped: {', '.join(pruned)}" if pruned else ""
        print(f"{part}: {len(diags)} diagrams -> {out_svg}{gone}" if diags else f"{part}: no diagrams{gone}")


if __name__ == "__main__":
    main()
