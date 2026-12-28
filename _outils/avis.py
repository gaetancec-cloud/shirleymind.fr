# Fabrique avis.html, en/avis.html et es/avis.html (28/12/2026), et reprend visites.js et avis.js du service commun.
#   python -X utf8 _outils/avis.py [adresse du service]
import html, pathlib, re, shutil, sys
ICI = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ICI.parent / "interface-cerveau" / "services" / "audience" / "site"
SERVICE = sys.argv[1] if len(sys.argv) > 1 else "https://audience.lechuza-art.workers.dev"
SCRIPTS = (f'<script src="/visites.js" data-service="{SERVICE}" defer></script>\n'
           f'<script src="/avis.js" data-service="{SERVICE}" data-site="shirleymind" data-mail="contact@shirleymind.com" data-bouton="btn" defer></script>\n')
T = {
 "fr": ("Les avis des clients", "← Retour à l'accueil", "Comment ces avis sont recueillis", [
   "Un avis se donne avec un lien personnel que nous envoyons à une personne qui se sert de Shirley. Le lien sert une seule fois. Sous chaque avis, nous disons ce qui lie cette personne à nous, par exemple « client en essai gratuit ».",
   "Tous les avis paraissent dès leur envoi, bons ou mauvais, du plus récent au plus ancien. Nous n'offrons rien en échange d'un avis. Les adresses de sites et de courriel sont retirées des textes.",
   "Un avis n'est retiré que s'il est injurieux, contraire à la loi, sans rapport avec Shirley, ou s'il donne des informations personnelles sur quelqu'un. Son auteur en reçoit la raison. Pour modifier ou retirer le vôtre, ou signaler un avis qui vous semble faux, écrivez-nous : c'est gratuit."]),
 "en": ("Customer reviews", "← Back to the home page", "How these reviews are collected", [
   "Reviews are given through a personal link that we send to someone who uses Shirley. The link works once. Under each review we say how that person is connected to us, for example “customer on a free trial”.",
   "All reviews appear as soon as they are sent, good or bad, from the most recent to the oldest. We offer nothing in exchange for a review. Website and email addresses are removed from the texts.",
   "A review is only removed if it is insulting, unlawful, unrelated to Shirley, or gives personal information about someone. Its author is told why. To change or remove yours, or to report a review that seems false to you, write to us: it is free."]),
 "es": ("Las opiniones de los clientes", "← Volver al inicio", "Cómo se recogen estas opiniones", [
   "Las opiniones se dan con un enlace personal que enviamos a una persona que usa Shirley. El enlace sirve una sola vez. Debajo de cada opinión decimos qué une a esa persona con nosotros, por ejemplo «cliente en prueba gratuita».",
   "Todas las opiniones aparecen en cuanto se envían, buenas o malas, de la más reciente a la más antigua. No ofrecemos nada a cambio de una opinión. Las direcciones de sitios y de correo se eliminan de los textos.",
   "Una opinión solo se retira si es insultante, contraria a la ley, ajena a Shirley, o si da información personal sobre alguien. Su autor recibe el motivo. Para modificar o retirar la suya, o señalar una opinión que le parezca falsa, escríbanos: es gratis."]),
}
for l, (titre, retour, comment, regles) in T.items():
    p = "" if l == "fr" else "../"
    tete = "".join(f'<link rel="alternate" hreflang="{x}" href="https://shirleymind.com/{"" if x == "fr" else x + "/"}avis.html">\n' for x in T)
    corps = "\n".join(f"  <p>{html.escape(r, quote=False)}</p>" for r in regles)
    (ICI / ("" if l == "fr" else l)).joinpath("avis.html").write_text(f"""<!doctype html>
<html lang="{l}"{'' if l == 'fr' else ' translate="no"'}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre} · Shirley</title>
{tete}<link rel="stylesheet" href="{p}style.css?v=8">
<style>
  .legal{{max-width:760px;margin:0 auto;padding:56px 22px 80px}}
  .legal h1{{font-size:2.2rem}}
  .legal h2{{font-size:1.25rem;margin-top:2.4em}}
  .legal a{{color:var(--orange)}}
</style>
</head>
<body>
<main class="legal" id="avis-page">
  <p><a href="{'index.html' if l == 'fr' else './'}">{retour}</a></p>
  <div class="av-lieu"><h1>{titre}</h1><div class="av-liste"></div></div>
  <h2>{comment}</h2>
{corps}
  <p><a href="mailto:contact@shirleymind.com">contact@shirleymind.com</a></p>
</main>
{SCRIPTS}</body>
</html>
""", encoding="utf-8", newline="\n")
for f in ("visites.js", "avis.js"): shutil.copy2(SOURCE / f, ICI / f)
css = ICI / "style.css"; s = css.read_text(encoding="utf-8").split("\n/* Avis des clients")[0].rstrip("\n") + "\n"
css.write_text(s + (SOURCE / "avis.css").read_text(encoding="utf-8") + "#avis-page,#avis-accueil{--av:var(--orange)}\n", encoding="utf-8", newline="\n")
# les pages francaises : compteur partout, bloc d'avis a l'accueil (traduit ensuite par traduire.py)
for f in ("index.html", "conditions.html", "mentions-legales.html", "sous-traitance.html"):
    t = (ICI / f).read_text(encoding="utf-8")
    t = re.sub(r'<script src="/(visites|avis)\.js"[^>]*></script>\n', "", t); assert t.count("</body>") == 1, f
    t = t.replace("</body>", (SCRIPTS if f == "index.html" else SCRIPTS.splitlines(True)[0]) + "</body>")
    if f == "index.html" and 'id="avis-accueil"' not in t:
        a = '<section class="band" id="contact">'; assert t.count(a) == 1
        t = t.replace(a, '<section class="band" id="avis-accueil" hidden>\n  <div class="in">\n    <h2>Ce que les clients en disent.</h2>\n    <div class="av-liste"></div>\n  </div>\n</section>\n\n' + a)
    (ICI / f).write_text(re.sub(r"style\.css\?v=7", "style.css?v=8", t), encoding="utf-8", newline="\n")
print("avis et compteur poses :", SERVICE)
