import json
import time
from backend.app import app, SAILS_BY_ID

client = app.test_client()

print("--- DEBUT DU TEST DE BOUCLE DE JEU COMPLETE ---")

# 1. Recuperation liste autocompletion
res = client.get("/api/sail/list")
assert res.status_code == 200
sails_list = res.get_json()["sails"]
assert len(sails_list) == 100
print("[OK] Liste d'autocompletion : 100 voiles chargees.")

# 2. Demarrage d'une partie Mode Normal
res = client.post("/api/sail/start", json={"mode": "normal", "type": "daily"})
assert res.status_code == 200
data = res.get_json()
assert data["current_blur_level"] == 5
assert data["max_attempts"] == 5
print("[OK] Partie initialisee : niveau 5.")

# 3. Verification securite niveau 0 bloque
res = client.get("/api/sail/image?level=0")
assert res.status_code == 403
print("[OK] Niveau 0 interdit (403) avant resolution.")

# 4. Simulation de 4 echecs successifs avec verification des debloquages
with client.session_transaction() as sess:
    target_id = sess["target_id"]
    target_name = SAILS_BY_ID[target_id]["name"]

# Choisir 5 voiles qui ne sont PAS la cible
wrong_sails = [s for s in sails_list if s != target_name][:5]

for i, wrong_name in enumerate(wrong_sails[:4], start=1):
    time.sleep(0.45)
    res = client.post("/api/sail/guess", json={"guess": wrong_name})
    assert res.status_code == 200
    res_data = res.get_json()
    assert res_data["is_win"] is False
    assert res_data["attempts_used"] == i
    expected_level = 5 - i
    assert res_data["unlocked_blur_level"] == expected_level, f"Attendu niveau {expected_level}, recu {res_data['unlocked_blur_level']}"
    
    # Verification acces image debloquee
    img_res = client.get(f"/api/sail/image?level={expected_level}")
    assert img_res.status_code == 200
    assert img_res.content_type == "image/webp"

    # Verification que le niveau 0 est TOUJOURS interdit
    assert client.get("/api/sail/image?level=0").status_code == 403
    print(f"[OK] Echec {i} valide -> niveau de flou {expected_level} debloque.")

# 5. 5eme et dernier echec -> fin de partie (Defaite)
time.sleep(0.45)
fifth_wrong = wrong_sails[4]
res = client.post("/api/sail/guess", json={"guess": fifth_wrong})
assert res.status_code == 200
res_data = res.get_json()
assert res_data["is_win"] is False
assert res_data["game_over"] is True
assert res_data["unlocked_blur_level"] == 0
assert "target" in res_data
assert res_data["target"]["name"] == target_name
print("[OK] 5eme echec -> Fin de partie, cible revelee et image nette debloquee.")

# 6. Maintenant que la partie est terminee, le niveau 0 doit etre autorise
res_img_clear = client.get("/api/sail/image?level=0")
assert res_img_clear.status_code == 200
assert res_img_clear.content_type == "image/webp"
print("[OK] Niveau 0 desormais accessible conformement a l'autorisation post-partie.")

# 7. Tentative apres fin de partie
res_after = client.post("/api/sail/guess", json={"guess": target_name})
assert res_after.status_code == 400
assert "deja terminee" in res_after.get_json()["error"]
print("[OK] Requete apres game_over rejetee avec code 400.")

print("--- TOUS LES TESTS FONCTIONNELS ET DE CYBERSECURITE SONT VALIDES A 100% ---")
