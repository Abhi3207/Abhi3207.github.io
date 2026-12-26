"""Rebuild the HTML shells in projects/ after changing the list below. usage: python make-pages.py"""
import pathlib
P = {
 "octagon": ("Octagon", "Optum", "Six healthcare agents behind one orchestrator, with role checks, citations and an audit trail", ""),
 "advocate": ("Customer Advocate Agent", "Verizon", "An orchestrator, MCP tools, domain agents, MMR re-ranking and two-tier evaluation", ""),
 "coach": ("Smart AI Coach", "Verizon", "Technician KPIs, a QLoRA fine-tuned flan-t5-xl and micro-batched GPU serving", ""),
 "convoiq": ("ConvoIQ", "Verizon", "Small and large language models sharing 150,000 calls a day", ""),
 "retail": ("Retail Store Visit Count", "Verizon", "Detection, IoU matching and tracking to count store visitors", ""),
 "vocalvault": ("VocalVault", "Open source", "Audio-to-audio search with chunking, embeddings, distance limits and merging", "VocalVault"),
 "hr": ("HR-automation", "Open source", "A supervisor and six recruitment agents with retries, skips and scoring", "HR-automation"),
 "ragapi": ("rag-api", "Open source", "Chunking, retrieval, prompt building and streaming for a local model", "rag-api"),
 "buddy": ("buddy_msg", "Open source", "A chat message passing through rate limits, a database, a retry queue and live rooms", "buddy_msg"),
}
for id, (name, where, about, repo) in P.items():
    link = f' · <a href="https://github.com/Abhi3207/{repo}">Code on GitHub</a>' if repo else ""
    (pathlib.Path(__file__).parent / "projects" / f"{id}.html").write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name} explained</title>
<meta name="claude:search" content="Interactive architecture explainer for {name}. {about}. Data flows left to right through columns joined by coloured ribbons. Visitors change the controls, run the flow, open boxes for the maths and follow a guided tour, in the style of a visual model explainer.">
<meta name="description" content="{about}.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;800&display=swap">
<link rel="stylesheet" href="explain.css">
</head>
<body>
<header><div><a href="../index.html#{id}">Back to portfolio</a><h1>{name}</h1><span style="font-size:15px;color:var(--soft)">{where}{link}</span></div><div id="ctl"></div></header>
<main id="stage" tabindex="-1"><div id="flow"></div></main>
<aside id="card" aria-label="Guide"><button class="x" type="button" aria-label="Close guide">×</button><h2></h2><p id="say" aria-live="polite">{about}.</p>
<div class="foot"><button class="btn alt" id="prev" type="button">Back</button><progress aria-hidden="true"></progress><span id="count"></span><button class="btn" id="next" type="button">Next</button></div><p class="note" id="note"></p></aside>
<button class="btn" id="open" type="button" hidden>Open guide</button>
<dialog id="zoom"><div></div><button class="btn" type="button" style="margin-top:12px">Close</button></dialog>
<script src="explain.js"></script>
<script src="{id}.js"></script>
</body>
</html>
''', encoding="utf-8", newline="\n")
print(len(P), "pages written")
