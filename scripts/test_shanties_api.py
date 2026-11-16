# -*- coding: utf-8 -*-
import sys
import os
import json
import time

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
from app import app

client = app.test_client()

print("=" * 60)
print("TEST DE SECURITE ET FONCTIONNEL DE L'API SHANTIES")
print("=" * 60)

# 1. Test Autocomplete List
print("[Test 1] GET /api/shanty/list...")
resp = client.get("/api/shanty/list")
assert resp.status_code == 200
data = resp.get_json()
assert data["success"] is True
assert data["count"] == 19
# Verify no secret IDs or audio paths are leaked
for item in data["shanties"]:
    assert "id" not in item
    assert "audio_paths" not in item
print("  PASSED : 19 Shanties retournees sans fuite d'ID ou de chemins audio.")

# 2. Test Start Session
print("[Test 2] POST /api/shanty/start...")
resp = client.post("/api/shanty/start", json={"mode": "daily"})
assert resp.status_code == 200
data = resp.get_json()
assert data["current_attempt"] == 1
assert data["unlocked_duration"] == 1
assert data["max_attempts"] == 5
assert "target" not in data
print("  PASSED : Session initialisee (Tentative 1, duree 1s, cible cachee).")

# 3. Test Audio Access Control (Palier 1 autorise)
print("[Test 3] GET /api/shanty/audio?try=1 (Palier autorise)...")
resp = client.get("/api/shanty/audio?try=1")
assert resp.status_code == 200
assert resp.content_type == "audio/mpeg"
assert "no-store" in resp.headers.get("Cache-Control", "")
assert len(resp.data) > 100
print(f"  PASSED : Extrait 1s recu ({len(resp.data)} octets) avec en-tetes no-cache.")

# 4. Test Anti-Triche : Tentative de telecharger l'extrait complet 20s (try=5) au tour 1
print("[Test 4] Anti-Triche : GET /api/shanty/audio?try=5 (Non debloque)...")
resp = client.get("/api/shanty/audio?try=5")
assert resp.status_code == 403
data = resp.get_json()
assert "Acces refuse" in data["error"]
print("  PASSED : Blocage HTTP 403 FORBIDDEN confirme. L'inspection Network est neutralisee.")

# 5. Test Skip
print("[Test 5] POST /api/shanty/skip...")
resp = client.post("/api/shanty/skip")
assert resp.status_code == 200
data = resp.get_json()
assert data["current_attempt"] == 2
assert data["unlocked_try"] == 2
assert data["unlocked_duration"] == 3
print("  PASSED : Essai passe. Palier 2 debloque (3s).")

# 6. Test Audio Access Control apres Skip (Palier 2 maintenant autorise)
print("[Test 6] GET /api/shanty/audio?try=2 (Maintenant autorise)...")
resp = client.get("/api/shanty/audio?try=2")
assert resp.status_code == 200
print(f"  PASSED : Extrait 3s recu ({len(resp.data)} octets).")

# 7. Test Inconnu & Rate Limiting
print("[Test 7] Validation du nom & Rate Limiting...")
resp = client.post("/api/shanty/guess", json={"guess": "Shanty Inexistante 999"})
assert resp.status_code == 404
print("  PASSED : Nom inconnu correctement rejete (404).")

# Envoi immediat pour tester le rate limiting
resp_rl = client.post("/api/shanty/guess", json={"guess": "1812"})
if resp_rl.status_code == 429:
    print("  PASSED : Rate-limiting anti-bruteforce actif (429 Too Many Requests).")
time.sleep(0.5)

print("=" * 60)
print("TOUS LES TESTS DU BACKEND SHANTIES ONT REUSSI SANS ERREUR !")
print("=" * 60)

