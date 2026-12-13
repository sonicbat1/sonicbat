import struct

NOTE_TO_MIDI = {
    "C": 60, "C#": 61, "D": 62, "D#": 63, "E": 64, "F": 65,
    "F#": 66, "G": 67, "G#": 68, "A": 69, "A#": 70, "B": 71,
}


def _vlq(value: int) -> bytes:
    value = max(0, int(value))
    buf = [value & 0x7F]
    value >>= 7
    while value:
        buf.append((value & 0x7F) | 0x80)
        value >>= 7
    return bytes(reversed(buf))


def _chord_to_notes(chord_name: str) -> list[int]:
    if chord_name.endswith("m"):
        root = chord_name[:-1]
        intervals = [0, 3, 7]
    else:
        root = chord_name
        intervals = [0, 4, 7]
    base = NOTE_TO_MIDI.get(root, 60)
    return [base + i for i in intervals]


def build_chords_midi(chords: list[dict], bpm: float = 120.0) -> bytes:
    """Tespit edilen akor dizilimini standart Type-0 MIDI (.mid) baytlarına çevirir."""
    tpq = 480  # ticks per quarter note
    bpm = max(40.0, min(240.0, float(bpm or 120.0)))
    tempo_us = int(round(60_000_000 / bpm))

    track = bytearray()
    # Tempo meta event
    track += b"\x00\xFF\x51\x03" + tempo_us.to_bytes(3, "big")

    ticks_per_sec = tpq * (bpm / 60.0)
    last_tick = 0

    for item in chords:
        start_tick = int(round(float(item["start"]) * ticks_per_sec))
        end_tick = int(round(float(item["end"]) * ticks_per_sec))
        dur_ticks = max(tpq // 2, end_tick - start_tick)
        notes = _chord_to_notes(item["chord"])

        delta_start = max(0, start_tick - last_tick)
        for idx, n in enumerate(notes):
            track += _vlq(delta_start if idx == 0 else 0)
            track += bytes([0x90, n, 84])

        for idx, n in enumerate(notes):
            track += _vlq(dur_ticks if idx == 0 else 0)
            track += bytes([0x80, n, 0])

        last_tick = start_tick + dur_ticks

    # End of track
    track += b"\x00\xFF\x2F\x00"

    header = b"MThd" + struct.pack(">IHHH", 6, 0, 1, tpq)
    mtrk = b"MTrk" + struct.pack(">I", len(track)) + bytes(track)
    return header + mtrk