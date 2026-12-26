"""Build projects/*.html from src/*.html. usage: python build.py
Each src file is the body of one case study, with its own <style> and <script>."""
import pathlib, re
ROOT = pathlib.Path(__file__).parent
V, O = "Verizon", "Open source"
# id: name, lede, facts, repository
P = {
 "octagon": ("Octagon", "Six healthcare agents behind one orchestrator, helping Registered Nurses and Medical Directors with prior authorization and case management.",
   [("Company", "Optum"), ("When", "August 2026 to present"), ("Used by", "Registered Nurses, Medical Directors"), ("Built with", "Multi-agent orchestration, RAG, ServiceNow, CI/CD")], ""),
 "advocate": ("Customer Advocate Agent", "An agent system that notices trouble and steps in before the customer has to call.",
   [("Company", V), ("Aim", "Better experience, fewer inbound calls"), ("Built with", "MCP, RAG, Milvus, MMR re-ranking")], ""),
 "coach": ("Smart AI Coach", "Personal coaching and performance reviews for field technicians, written by a fine-tuned language model.",
   [("Company", V), ("Result", "46% lower on-field error rate"), ("Built with", "flan-t5-xl, QLoRA, Gemini, GKE")], ""),
 "convoiq": ("ConvoIQ", "More than 150,000 customer calls, processed and enriched every day inside a four-hour window.",
   [("Company", V), ("Scale", "150,000+ calls a day"), ("Built with", "Custom SLMs, Gemini, a semantic layer")], ""),
 "retail": ("Retail Store Visit Count", "Counting visitors in real time on a camera at the edge, without counting anyone twice.",
   [("Company", V), ("Speed", "35–40 fps, up from 12–20"), ("Cost", "50% less compute and infrastructure"), ("Built with", "YOLO, RF-DETR, ByteTrack, Deep SORT, OAK-D")], ""),
 "vocalvault": ("VocalVault", "Search a library of recordings with a sound. There is no speech-to-text anywhere in the pipeline.",
   [("Type", O), ("Query with", "A recording or a description"), ("Built with", "CLAP, ChromaDB, Python")], "VocalVault"),
 "hr": ("HR-automation", "A recruitment pipeline from job posting to final selection, run by a supervisor and six worker agents.",
   [("Type", O), ("Agents", "Six, plus a supervisor"), ("Built with", "LangGraph, FastAPI, Streamlit")], "HR-automation"),
 "ragapi": ("rag-api", "Question answering over your own documents, running entirely on a local model.",
   [("Type", O), ("Answers", "Single-turn, multi-turn, streaming"), ("Built with", "FastAPI, ChromaDB, Ollama, Docker")], "rag-api"),
 "buddy": ("buddy_msg", "Real-time messaging for friends, built to practise system design.",
   [("Type", O), ("Features", "Typing, read receipts, presence"), ("Built with", "Express, Socket.IO, SQLite, JWT")], "buddy_msg"),
}
ids = list(P)
for i, (id, (name, lede, facts, repo)) in enumerate(P.items()):
    nxt = ids[(i + 1) % len(ids)]
    if repo: facts = facts + [("Code", f'<a href="https://github.com/Abhi3207/{repo}">github.com/Abhi3207/{repo}</a>')]
    dl = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in facts)
    body = (ROOT / "src" / f"{id}.html").read_text(encoding="utf-8")
    arch = re.search(r'<section class="sec">(?:(?!</section>).)*?id="sys".*?</section>', body, re.S)[0]
    body = body.replace(arch, "").replace("<section", arch + "\n<section", 1)  # the architecture always comes first
    (ROOT / "projects" / f"{id}.html").write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name} case study</title>
<meta name="claude:search" content="Case study of {name}. {lede} Has a clickable architecture diagram, an interactive figure and notes on the design decisions, under flowing silk artwork.">
<meta name="description" content="{lede}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap">
<link rel="stylesheet" href="../assets/site.css">
</head>
<body data-p="{id}">
<nav class="dock" aria-label="Site"><a href="../index.html">Home</a><a href="../index.html#work">Work</a><a href="../index.html#code">Open source</a><a href="../index.html#contact">Contact</a></nav>
<header class="cover panel"><canvas data-silk="{id}" aria-hidden="true"></canvas>
<h1>{name}</h1><p class="lede">{lede}</p>
<dl class="facts">{dl}</dl></header>
<script src="../assets/kit.js"></script>
<main class="in">
{body}
</main>
<footer><a class="next panel" href="{nxt}.html"><canvas data-silk="{nxt}" aria-hidden="true"></canvas><span>Next project</span><span class="serif">{P[nxt][0]}</span><span class="arr" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M13 5l7 7-7 7"/></svg></span></a></footer>
<script src="../assets/bot.js"></script>
<script src="../assets/silk.js"></script>
</body>
</html>
''', encoding="utf-8", newline="\n")
print(len(P), "pages built")
