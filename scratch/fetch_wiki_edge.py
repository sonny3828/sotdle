import subprocess, json, time, urllib.request, urllib.parse, socket, os

cmd = [
    r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    '--headless=new',
    '--remote-debugging-port=9346',
    '--no-first-run',
    '--no-default-browser-check',
    'https://seaofthieves.wiki.gg/wiki/Bone_Caller'
]

proc = subprocess.Popen(cmd)
time.sleep(4)

try:
    req = urllib.request.urlopen('http://127.0.0.1:9346/json')
    pages = json.loads(req.read().decode())
    target = None
    for p in pages:
        if p.get('type') == 'page' and 'Bone_Caller' in p.get('url', ''):
            target = p
            break
    assert target, "Target page not found!"
    ws_url = target.get('webSocketDebuggerUrl')
    parsed = urllib.parse.urlparse(ws_url)
    s = socket.create_connection((parsed.hostname, parsed.port))
    
    key = 'dGhlIHNhbXBsZSBub25jZQ=='
    req_lines = [
        f'GET {parsed.path} HTTP/1.1',
        f'Host: {parsed.hostname}:{parsed.port}',
        'Upgrade: websocket',
        'Connection: Upgrade',
        f'Sec-WebSocket-Key: {key}',
        'Sec-WebSocket-Version: 13',
        '\r\n'
    ]
    s.sendall('\r\n'.join(req_lines).encode())
    resp = b''
    while b'\r\n\r\n' not in resp:
        resp += s.recv(4096)
    
    def send_ws(msg_dict):
        payload = json.dumps(msg_dict).encode('utf-8')
        length = len(payload)
        frame = bytearray([0x81])
        if length < 126:
            frame.append(0x80 | length)
        elif length < 65536:
            frame.append(0x80 | 126)
            frame.extend(length.to_bytes(2, 'big'))
        else:
            frame.append(0x80 | 127)
            frame.extend(length.to_bytes(8, 'big'))
        mask = [0x12, 0x34, 0x56, 0x78]
        frame.extend(mask)
        masked_payload = bytearray(payload)
        for i in range(len(masked_payload)):
            masked_payload[i] ^= mask[i % 4]
        frame.extend(masked_payload)
        s.sendall(frame)

    s.settimeout(2.0)
    def recv_frames():
        msgs = []
        try:
            while True:
                data = s.recv(8192)
                if not data: break
                offset = 0
                while offset < len(data):
                    b1 = data[offset]
                    b2 = data[offset+1]
                    plen = b2 & 0x7f
                    offset += 2
                    if plen == 126:
                        plen = int.from_bytes(data[offset:offset+2], 'big')
                        offset += 2
                    elif plen == 127:
                        plen = int.from_bytes(data[offset:offset+8], 'big')
                        offset += 8
                    payload = data[offset:offset+plen]
                    offset += plen
                    try:
                        msgs.append(json.loads(payload.decode('utf-8', errors='ignore')))
                    except:
                        pass
        except socket.timeout:
            pass
        return msgs

    send_ws({'id': 1, 'method': 'Runtime.enable'})
    recv_frames()

    send_ws({'id': 2, 'method': 'Runtime.evaluate', 'params': {
        'expression': """(() => {
            const imgs = Array.from(document.querySelectorAll('img')).map(img => ({
                src: img.src,
                alt: img.alt,
                w: img.naturalWidth || img.width,
                h: img.naturalHeight || img.height
            }));
            return imgs.filter(i => i.src.includes('Bone') || i.src.includes('Caller') || i.src.includes('wiki.gg/images'));
        })()""",
        'returnByValue': True
    }})
    time.sleep(1)
    frames = recv_frames()
    for f in frames:
        if f.get('id') == 2:
            print("FOUND IMAGES:", json.dumps(f.get('result', {}), indent=2))

finally:
    proc.kill()

