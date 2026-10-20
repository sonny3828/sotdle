import urllib.request
import json

headers = {
    'apikey': 'sb_publishable_kYFgzAahl8HA19EQ-t-KFA_eRVaiFUc',
    'Authorization': 'Bearer sb_publishable_kYFgzAahl8HA19EQ-t-KFA_eRVaiFUc'
}

req = urllib.request.Request('https://urmkjycevfgizsfxroky.supabase.co/rest/v1/daily_solvers?select=*', headers=headers)
try:
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        print("daily_solvers:", json.dumps(data, indent=2))
except Exception as e:
    print("Error daily_solvers:", e)

req2 = urllib.request.Request('https://urmkjycevfgizsfxroky.supabase.co/rest/v1/leaderboard?select=*', headers=headers)
try:
    with urllib.request.urlopen(req2) as resp:
        data2 = json.loads(resp.read().decode('utf-8'))
        print("leaderboard count:", len(data2))
        print("sample leaderboard:", json.dumps(data2[:3], indent=2))
except Exception as e:
    print("Error leaderboard:", e)
