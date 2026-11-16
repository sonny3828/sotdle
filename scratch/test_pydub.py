import sys
try:
    import audioop_lts as audioop
    sys.modules['audioop'] = audioop
    sys.modules['pyaudioop'] = audioop
except ImportError:
    pass

from pydub import AudioSegment
import os

print("Testing pydub with audioop-lts...")
seg = AudioSegment.silent(duration=20000)
print("Silent audio created successfully, duration ms:", len(seg))
