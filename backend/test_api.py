import json
from backend.app import app

client = app.test_client()

print("[TEST] 1. Verification de la liste pour autocompletion...")
res = client.get("/api/sail/list")
assert res.status_code == 200
data = res.get_json()
assert data["success"] is True
assert data["count"] == 100
assert "Voiles du Kraken" in data["sails"]
# Verifier qu'aucune donnee secrete n'est presente
assert "id" not in data
assert "target" not in data
print("  Succes : 100 noms de voiles recus, zero donnee sensible.")

print("[TEST] 2. Demarrage d'une partie (Mode Normal)...")
res = client.post("/api/sail/start", json={"mode": "normal", "type": "daily"})
assert res.status_code == 200
data = res.get_json()
assert data["current_blur_level"] == 5
assert data["max_attempts"] == 5
print("  Succes : Partie demarree au niveau de flou 5.")

print("[TEST] 3. Tentative de triche : requete directe sur l'image nette (level 0)...")
res = client.get("/api/sail/image?level=0")
assert res.status_code == 403, f"Attendu 403, recu {res.status_code}"
print("  Succes : Acces tricheur a l'image nette bloque avec code 403 Forbidden !")

print("[TEST] 4. Requete legitime pour le niveau autorise (level 5)...")
res = client.get("/api/sail/image?level=5")
assert res.status_code == 200
assert res.content_type == "image/webp"
assert len(res.data) > 0
print(f"  Succes : Image floutee de niveau 5 recue ({len(res.data)} octets).")

print("[TEST] 5. Soumission d'une mauvaise voile en Mode Normal...")
res = client.post("/api/sail/guess", json={"guess": "Voiles Banjo-Kazooie"})
assert res.status_code == 200
data = res.get_json()
assert data["success"] is True
assert data["is_win"] is False
assert data["attempts_used"] == 1
assert data["attempts_left"] == 4
assert data["unlocked_blur_level"] == 4
assert "comparison" in data
assert "luminescent" in data["comparison"]
assert "promotion" in data["comparison"]
assert "currency" in data["comparison"]
assert "price" in data["comparison"]
assert "release_date" in data["comparison"]
print("  Succes : Indices recus avec les 5 criteres compares.")

print("[TEST] 6. Verification de l'acces au niveau 4 debloque...")
res = client.get("/api/sail/image?level=4")
assert res.status_code == 200
print("  Succes : Niveau 4 accessible apres 1 erreur.")

print("[TEST] 7. Tentative de triche sur le niveau 2 alors qu'on est au niveau 4...")
res = client.get("/api/sail/image?level=2")
assert res.status_code == 403
print("  Succes : Requete par anticipation du niveau 2 bloquee avec 403 !")

print("[TEST] 8. Demarrage et test du Mode Hard...")
res = client.post("/api/sail/start", json={"mode": "hard", "type": "daily"})
assert res.status_code == 200
res = client.post("/api/sail/guess", json={"guess": "Voiles Banjo-Kazooie"})
assert res.status_code == 200
data = res.get_json()
assert data["comparison"] is None, "Le Mode Hard ne doit renvoyer aucun indice de comparaison !"
print("  Succes : Le Mode Hard ne renvoie strictement aucun indice.")

print("[TEST] TOUS LES TESTS DE SECURITE ET D'API SONT VALIDES AVEC SUCCES !")

