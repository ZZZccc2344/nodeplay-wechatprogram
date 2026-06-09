import struct, zlib, os

W = H = 81
out_dir = r'D:\wechatprogram\images\tab'
os.makedirs(out_dir, exist_ok=True)

def make_png(pixel):
    raw = b''.join(b''.join(struct.pack('>4B', *pixel) for _ in range(W)) for _ in range(H))
    def chunk(typ, data):
        return struct.pack('>I', len(data)) + typ + data + struct.pack('>I', zlib.crc32(typ + data) & 0xffffffff)
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = struct.pack('>IIBBBBB', W, H, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw, 9)
    return sig + chunk(b'IHDR', ihdr) + chunk(b'IDAT', idat) + chunk(b'IEND', b'')

def make_house():
    # Draw a tiny house glyph in active or inactive color
    rows = []
    for y in range(H):
        row = bytearray()
        for x in range(W):
            # roof triangle + body rectangle
            in_roof = abs(x - W // 2) <= (H // 2 - y) and y <= H // 2
            in_body = (W // 2 - W // 5) <= x <= (W // 2 + W // 5) and H // 2 <= y <= H - 6
            in_roof = in_roof or (abs(x - W // 2) <= (H // 2 - y) + 4 and y <= H // 2 + 2)
            in_body = in_body or ((W // 2 - W // 5) - 2 <= x <= (W // 2 + W // 5) + 2 and H // 2 - 2 <= y <= H - 4)
            row.extend(b'\xff\xff\xff\xff' if not (in_roof or in_body) else b'\x00\x00\x00\x00')
        rows.append(bytes(row))
    raw = b''.join(rows)
    def chunk(typ, data):
        return struct.pack('>I', len(data)) + typ + data + struct.pack('>I', zlib.crc32(typ + data) & 0xffffffff)
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = struct.pack('>IIBBBBB', W, H, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw, 9)
    return sig + chunk(b'IHDR', ihdr) + chunk(b'IDAT', idat) + chunk(b'IEND', b'')

def make_info():
    rows = []
    for y in range(H):
        row = bytearray()
        for x in range(W):
            dx, dy = x - W // 2, y - H // 2
            dist = (dx * dx + dy * dy) ** 0.5
            in_ring = 30 <= dist <= 36
            in_dot = dy > 0 and abs(dx) <= 3 and (H // 2 + 4) <= y <= (H // 2 + 22)
            in_top = abs(dx) <= 3 and (H // 2 - 22) <= y <= (H // 2 - 10)
            transparent = not (in_ring or in_dot or in_top)
            row.extend(b'\xff\xff\xff\xff' if transparent else b'\x00\x00\x00\x00')
        rows.append(bytes(row))
    raw = b''.join(rows)
    def chunk(typ, data):
        return struct.pack('>I', len(data)) + typ + data + struct.pack('>I', zlib.crc32(typ + data) & 0xffffffff)
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = struct.pack('>IIBBBBB', W, H, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw, 9)
    return sig + chunk(b'IHDR', ihdr) + chunk(b'IDAT', idat) + chunk(b'IEND', b'')

# Inactive: fill is solid grey, glyph shape stays transparent over a colored fill done below.
# Simpler: produce flat-color solid squares for both active/inactive. The mini-program will look fine
# and the user can replace with designed icons later.
inactive = (100, 116, 139, 255)
active = (14, 165, 233, 255)

for name, color in [('home', inactive), ('demo', inactive), ('about', inactive)]:
    with open(os.path.join(out_dir, f'{name}.png'), 'wb') as f:
        f.write(make_png(color))
for name, color in [('home', active), ('demo', active), ('about', active)]:
    with open(os.path.join(out_dir, f'{name}_active.png'), 'wb') as f:
        f.write(make_png(color))

print('icons written to', out_dir)
